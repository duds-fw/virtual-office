'use strict';
/**
 * live_payload_test.js — the console's live poll is answered by revision.
 *
 * The console polls GET /api/opencode/live every seven seconds. Before the
 * fix, every poll was answered with the whole board — about 900 KB, 98.9% of
 * it the board, which changes a few times a day — and the server rebuilt that
 * answer from scratch on every poll: three OpenCode calls and one RTK call,
 * roughly 0.72 s of work for a board that had not moved.
 *
 *   AC1  the revision rule: a reader that holds the current revision is not
 *        given the board; a reader that holds none, or a stale one, or lives
 *        in an office that cannot vouch for its own board, is given it
 *   AC2  the route over HTTP: the board travels only when it has to, and the
 *        half of the answer that costs a subprocess is collected once a
 *        minute rather than once a poll
 *   AC3  the console, in a real browser: it names the revision it holds, and
 *        it keeps the board it already has while the office withholds it
 *   AC4  the live list over HTTP: the console is answered with this office's
 *        own sessions — the host's session list answers for another office
 *        too — and the bill still counts the same sessions the same way
 *
 * The office under test is an isolated one: its own state directory, port and
 * credential. The live office is never touched.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState, isolatedStateEnv } = require('./test-state');
const STATE = prepareState('/tmp/agency-live-payload-test');

// The office's modules resolve the state directory when they load, so
// prepareState has to have run before this line.
const agency = require(path.join(ROOT, 'agency.js'));
const server = require(path.join(ROOT, 'server.js'));
const ui = require(path.join(ROOT, 'tools', 'ui_browser.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** A GET, as it came off the wire: the status, the body and its size. */
function request(url, timeoutMs = 5000, headers = null) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (r) => { if (!settled) { settled = true; resolve(r); } };
    const req = http.get(url, { timeout: timeoutMs, headers: headers || undefined }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(body); } catch (e) { json = null; }
        done({ status: res.statusCode, raw: body, bytes: Buffer.byteLength(body), json });
      });
    });
    req.on('error', (e) => done({ status: 0, raw: '', bytes: 0, json: null, error: String(e.message) }));
    req.on('timeout', () => { req.destroy(); done({ status: 0, raw: '', bytes: 0, json: null, error: 'timeout' }); });
  });
}

/**
 * A port nothing is listening on.
 *
 * The office under test must get a port of its own: a fixed port can already
 * be taken by another office on this host, and then the test would be probing
 * that other office and believe it had found its own.
 */
function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.unref();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

/**
 * The owner token of the isolated office.
 *
 * The office writes its owner secret on first start; the API wants the full
 * token form `<principalId>.<secret>`. The secret is never printed.
 */
function isolatedOwnerToken(state = STATE) {
  try {
    const secret = fs.readFileSync(path.join(state, 'owner.secret'), 'utf8').trim();
    return secret ? `owner.${secret}` : '';
  } catch (e) {
    return '';
  }
}

/**
 * A board with a known number of working agents.
 *
 * The roster decides the "Active Agents" tile: an entry that is not a manager
 * and carries load counts as working, one with no load counts as idle.
 */
function boardFixture(working) {
  const agent = (id, name, loadHours) => ({
    id, name, title: 'Engineer', matrixRole: 'backend_engineer', manager: false,
    department: 'engineering', phases: [], loadHours, capacityHours: 8,
  });
  const roster = [];
  for (let i = 0; i < working; i++) roster.push(agent(`agent_${i + 1}`, `Worker ${i + 1}`, 4));
  roster.push(agent('agent_idle', 'Idle One', 0));
  return {
    phases: [], gates: {}, escalationPath: [], projects: [], sprints: [], tasks: [],
    roster, escalations: [], activity: [], metrics: {}, standup: null,
  };
}

/**
 * The host's session list, as the office under test sees it.
 *
 * The OpenCode server on this host is shared with another office, so the list
 * answers for both. This office's own sessions are at the END of the list,
 * under forty of the other office's delegations: a list that is sliced before
 * it is filtered leaves this office's own sessions out of the console
 * altogether.
 */
const OWN_HUMAN = 'ses_scope_own_human';          // ACTIVE_SESSION_ID
const OWN_AUTOPILOT = 'ses_scope_own_autopilot';  // state/autopilot_session.json
const OWN_CHILD = 'ses_scope_own_child';          // a delegation of the autopilot
const FOREIGN_ROOT = 'ses_scope_foreign_root';    // the other office's autopilot

function scopeSessionList() {
  const now = Date.now();
  const tokens = (input, output) => ({ input, output, reasoning: 0, cache: { read: 0 } });
  const session = (id, extra) => Object.assign({
    id, title: id, agent: 'orchestrator', cost: 0,
    time: { updated: now }, tokens: tokens(0, 0),
  }, extra || {});
  const list = [];
  // The other office's delegations, above this office's own sessions.
  for (let i = 0; i < 40; i++) {
    list.push(session(`ses_scope_foreign_${i}`, {
      parentID: FOREIGN_ROOT,
      title: `another office's delegation ${i}`,
      tokens: tokens(1000, 1000),
    }));
  }
  // The other office's autopilot session — the same title this office's has,
  // which is how a foreign run used to be drawn as this office's own.
  list.push(session(FOREIGN_ROOT, { title: 'Virtual Office Autopilot', tokens: tokens(4000, 1000) }));
  list.push(session('ses_scope_foreign_child', {
    parentID: FOREIGN_ROOT, title: "another office's delegation", tokens: tokens(2000, 1000),
  }));
  // This office's own sessions, at the end of the host's list.
  list.push(session(OWN_HUMAN, { title: "owner's chat session", tokens: tokens(400, 100) }));
  list.push(session(OWN_AUTOPILOT, { title: 'Virtual Office Autopilot', tokens: tokens(900, 300) }));
  list.push(session(OWN_CHILD, {
    parentID: OWN_AUTOPILOT, title: 'a delegation of the office', agent: 'devops', tokens: tokens(700, 200),
  }));
  return list;
}

/**
 * The stubs of the office under test.
 *
 * The OpenCode CLI is replaced by a script that answers with the harness's
 * session list, so the office under test sees the host's list — this office's
 * sessions and another office's — and nothing else. Every other call is
 * answered with something the office cannot use, so the office under test
 * spends nothing.
 */
function writeScopeStubs(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const opencode = path.join(dir, 'opencode');
  fs.writeFileSync(opencode, [
    '#!/bin/sh',
    'case "$*" in',
    '  *session.list*)',
    '    cat "$SCOPE_STUB_SESSIONS"',
    '    exit 0',
    '    ;;',
    '  *)',
    '    printf \'stub\\n\'',
    '    exit 0',
    '    ;;',
    'esac',
    '',
  ].join('\n'));
  fs.chmodSync(opencode, 0o755);
  const mmx = path.join(dir, 'mmx');
  fs.writeFileSync(mmx, '#!/bin/sh\nprintf \'{"model_remains":[]}\n\'\nexit 0\n');
  fs.chmodSync(mmx, 0o755);
  const sessions = path.join(dir, 'sessions.json');
  fs.writeFileSync(sessions, JSON.stringify(scopeSessionList()));
  return { opencode, mmx, sessions };
}

(async () => {
  let child = null;
  let scopeChild = null;
  try {
    // ------------------------------------------------------------------ AC1
    console.log('\nAC1  the revision rule');
    // A missing export is a failure, not an abort: the harness has to keep
    // going and report what the rest of the office does, or a run against the
    // old code says only "it crashed".
    const wantsBoard = typeof server.wantsBoard === 'function' ? server.wantsBoard : null;
    check('the office exports the revision rule', !!wantsBoard, typeof server.wantsBoard);
    if (wantsBoard) {
      check('a caller that holds no board is given the board', wantsBoard(undefined, 'rev') === true);
      check('an empty revision means the caller holds no board', wantsBoard('', 'rev') === true);
      check('an office with no revision to vouch for gives the board', wantsBoard('rev', '') === true);
      check('a caller that holds the current revision is given no board', wantsBoard('rev', 'rev') === false);
      check('a caller that holds a stale revision is given the board', wantsBoard('stale', 'rev') === true);
    }

    const hasRevision = typeof agency.revision === 'function';
    check('the office publishes a revision', hasRevision, typeof agency.revision);
    const rev1 = hasRevision ? agency.revision() : null;
    const rev2 = hasRevision ? agency.revision() : null;
    check('the revision is a non-empty string', typeof rev1 === 'string' && rev1.length > 0, String(rev1));
    check('two calls with no write in between agree', rev1 === rev2, `${rev1} vs ${rev2}`);
    const before = rev1;
    const probe = agency.createTask({
      title: 'Live payload revision probe', phase: 'Planning', estimateHours: 2,
    });
    const after = agency.revision();
    check('a board write changes the revision', before !== after,
      `${before} vs ${after} (write: ${probe && probe.id ? probe.id : JSON.stringify(probe)})`);

    // ------------------------------------------------------------------ AC2
    console.log('\nAC2  the live route serves the board by revision');
    const PORT = await freePort();
    const baseUrl = `http://127.0.0.1:${PORT}`;
    let childUp = false;
    // AGENCY_LIVE_PAYLOAD_TEST_NO_ISOLATED_OFFICE=1 keeps the isolated office
    // from starting, so the checks that need it report FAIL, not SKIP.
    if (process.env.AGENCY_LIVE_PAYLOAD_TEST_NO_ISOLATED_OFFICE !== '1') {
      child = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
        cwd: ROOT,
        env: {
          ...process.env,
          PORT: String(PORT),
          HOST: '127.0.0.1',
          AGENCY_STATE_DIR: STATE,
          // The isolated office writes its own owner secret. Left unset it
          // would overwrite the live office's secret file.
          AGENCY_OWNER_SECRET_FILE: path.join(STATE, 'owner.secret'),
        },
        stdio: 'ignore',
      });
      for (let i = 0; i < 40 && !childUp; i++) {
        await new Promise((r) => setTimeout(r, 250));
        // The console page is exempt from the credential check; the API is
        // not, so a 401 there would say nothing about whether the office is up.
        const up = await request(`${baseUrl}/`, 1500);
        if (up.status === 200) childUp = true;
      }
    }
    const token = isolatedOwnerToken();

    if (!childUp) {
      fail++;
      console.log('  FAIL  the live route serves the board by revision :: the isolated office did not come up');
    } else {
      const headers = token ? { 'X-Agency-Token': token } : null;
      check('the isolated office has a credential of its own', !!token);
      // The first live request collects the session list and the day's
      // figures; it is given the time it needs.
      const full = await request(`${baseUrl}/api/opencode/live`, 120000, headers);
      const rev = full.json && full.json.boardRev;
      check('a caller that holds no board is given the board',
        full.status === 200 && typeof rev === 'string' && rev.length > 0
        && !!(full.json && full.json.agency) && typeof full.json.agency === 'object',
        `status ${full.status}, boardRev ${String(rev)}, agency ${full.json ? typeof full.json.agency : 'none'}`);
      const same = await request(`${baseUrl}/api/opencode/live?board=${encodeURIComponent(rev || '')}`, 120000, headers);
      check('the answer names the revision even when the board is withheld',
        same.status === 200 && !!(same.json && same.json.boardRev), `status ${same.status}`);
      check('a caller that holds the board is not given it again',
        !!(same.json && !('agency' in same.json)),
        same.json ? `keys: ${Object.keys(same.json).join(', ')}` : 'no body');
      const stale = await request(`${baseUrl}/api/opencode/live?board=stale-revision`, 120000, headers);
      check('a caller that holds a stale revision is given the board again',
        !!(stale.json && stale.json.agency), stale.json ? `keys: ${Object.keys(stale.json).join(', ')}` : 'no body');
      check('the board-less answer is smaller than the full one', same.bytes < full.bytes,
        `${same.bytes} vs ${full.bytes} bytes`);
      // The slow half of the answer is collected once a minute, so two polls a
      // second apart share one collection.
      await new Promise((r) => setTimeout(r, 1000));
      const again = await request(`${baseUrl}/api/opencode/live?board=${encodeURIComponent(rev || '')}`, 120000, headers);
      const gotA = full.json && full.json.savings && full.json.savings.collectedAt;
      const gotB = again.json && again.json.savings && again.json.savings.collectedAt;
      check('two polls a second apart share one collection of the slow parts',
        gotA !== undefined && gotA !== null && gotA === gotB, `${gotA} vs ${gotB}`);
    }

    // ------------------------------------------------------------------ AC3
    console.log('\nAC3  the console names the revision it holds');
    if (!childUp) {
      fail++;
      console.log('  FAIL  the console proof ran :: the isolated office did not come up');
    } else if (!token) {
      fail++;
      console.log('  FAIL  the console proof ran :: the isolated office has no owner credential');
    } else {
      const browser = await browserProof(baseUrl, token);
      if (!browser.ran) {
        fail++;
        console.log(`  FAIL  the console proof ran :: ${browser.reason}`);
      } else {
        check('the console\'s first live request named no revision',
          browser.firstCarriedNoBoard === true, `${browser.requests} live requests seen`);
        check('a later live request named the revision the console holds',
          browser.namedRev === 'rev-1', String(browser.namedRev));
        check('the console keeps the board it already has while the office withholds it',
          browser.withheld === true && browser.tile1 === '1',
          `withheld ${browser.withheld}, tile "${browser.tile1}"`);
        check('the console takes the new board when the office moves on',
          browser.tile2 === '3', `tile "${browser.tile2}"`);
        check('the console raised no error', browser.errors.length === 0, browser.errors.join(' | '));
      }
    }

    // ------------------------------------------------------------------ AC4
    console.log('\nAC4  the live list shows this office\'s own sessions');
    // The host's session list answers for every office on this host. The
    // office publishes its own sessions and no one else's, and it publishes
    // them the way the bill counts them: one closure, the accounting's roots.
    const scope = isolatedStateEnv('/tmp/agency-live-payload-scope', process.env, { copyLiveState: false });
    // The office under test needs an autopilot session of its own: the id in
    // state/autopilot_session.json is a root of its tree, so a session under
    // it is the office's own and a session under anything else is another
    // office's.
    fs.writeFileSync(path.join(scope.dir, 'autopilot_session.json'),
      JSON.stringify({ sessionID: OWN_AUTOPILOT, modelKey: null, createdAt: Date.now() }, null, 2));
    const scopeStubs = writeScopeStubs('/tmp/agency-live-payload-stubs');
    const scopePort = await freePort();
    const scopeBase = `http://127.0.0.1:${scopePort}`;
    scopeChild = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
      cwd: ROOT,
      env: {
        ...scope.env,
        PORT: String(scopePort),
        HOST: '127.0.0.1',
        VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE: '1',
         OPENCODE_BIN: scopeStubs.opencode,
        MMX_BIN: scopeStubs.mmx,
        SCOPE_STUB_SESSIONS: scopeStubs.sessions,
        // The owner's chat session is a root of the office's own tree.
        ACTIVE_SESSION_ID: OWN_HUMAN,
      },
      stdio: 'ignore',
    });
    let scopeUp = false;
    for (let i = 0; i < 40 && !scopeUp; i++) {
      await new Promise((r) => setTimeout(r, 250));
      // The console page is exempt from the credential check; the API is not.
      const up = await request(`${scopeBase}/`, 1500);
      if (up.status === 200) scopeUp = true;
    }
    if (!scopeUp) {
      fail++;
      console.log('  FAIL  the live list shows this office\'s own sessions :: the stubbed office did not come up');
    } else {
      const scopeToken = isolatedOwnerToken(scope.dir);
      const scopeHeaders = scopeToken ? { 'X-Agency-Token': scopeToken } : null;
      check('the stubbed office has a credential of its own', !!scopeToken);
      const live = await request(`${scopeBase}/api/opencode/live`, 120000, scopeHeaders);
      const payload = live.json || {};
      const ids = (Array.isArray(payload.sessions) ? payload.sessions : []).map((s) => s.id);
      check('the other office\'s sessions are not in the live list',
        live.status === 200 && !ids.some((id) => String(id).startsWith('ses_scope_foreign')),
        `status ${live.status}, ids ${ids.join(', ')}`);
      check('this office\'s own sessions are in the live list',
        [OWN_HUMAN, OWN_AUTOPILOT, OWN_CHILD].every((id) => ids.includes(id)),
        `ids ${ids.join(', ')}`);
      check('a foreign session above the office\'s own session does not crowd it out of the slice',
        ids.includes(OWN_HUMAN) && ids.length <= 30,
        `ids ${ids.join(', ')}`);
      check('the console\'s active run is this office\'s own autopilot session',
        !!(payload.activeRun && payload.activeRun.sessionID === OWN_AUTOPILOT),
        payload.activeRun ? `session ${payload.activeRun.sessionID}` : 'no active run');
      // The bill is not moved by the refactor: the same stub, the same roots
      // and the same figures per role as the accounting gave before.
      const usage = (payload.tokens && payload.tokens.usage) || {};
      const byRole = Array.isArray(usage.byRole) ? usage.byRole : [];
      const roleTokens = (key) => {
        const r = byRole.find((x) => x.matrixRole === key);
        return r ? r.tokens : null;
      };
      check('the accounting counts this office\'s own sessions and no one else\'s',
        usage.total === 2600, `total ${usage.total}`);
      check('the accounting still bills the autopilot session to the lead',
        roleTokens('orchestrator_lead') === 1200, `${roleTokens('orchestrator_lead')}`);
      check('the accounting still bills a delegation to its role',
        roleTokens('devops_sre') === 900, `${roleTokens('devops_sre')}`);
      check('the accounting still bills the owner\'s session to the orchestrator',
        roleTokens('orchestrator') === 500, `${roleTokens('orchestrator')}`);
    }
  } catch (e) {
    fail++;
    console.log(`  FAIL  the harness ran to the end :: ${String(e && e.message ? e.message : e)}`);
  } finally {
    if (child) child.kill('SIGTERM');
    if (scopeChild) scopeChild.kill('SIGTERM');
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();

/**
 * The console, in a real browser.
 *
 * The office's live endpoint is mocked so the proof can say what the office
 * holds and when it moves. The mock states the office's own rule: the board
 * is attached when the request carries no revision, or when the revision it
 * carries is not the one the office has. The console has to notice that
 * difference on its own — the proof watches the requests it makes and the
 * tile it ends up drawing.
 */
async function browserProof(baseUrl, token) {
  if (!ui.loadPlaywright()) return { ran: false, reason: 'no playwright' };
  if (!ui.findChromium()) return { ran: false, reason: 'no chromium' };

  const seen = [];
  const errors = [];
  let currentRev = 'rev-1';
  let working = 1;

  const handle = (route) => {
    const url = new URL(route.request().url());
    const board = url.searchParams.get('board');
    const withBoard = !board || board !== currentRev;
    seen.push({ board, rev: currentRev, withBoard });
    const payload = { connected: true, boardRev: currentRev, activeRun: null };
    if (withBoard) payload.agency = boardFixture(working);
    route.fulfill({
      status: 200, contentType: 'application/json', body: JSON.stringify(payload),
    });
  };

  let browser = null;
  try {
    browser = await ui.launchBrowser();
    const { page, consoleErrors } = await ui.openConsole(browser, {
      baseUrl,
      token,
      onPage: (p) => {
        // Collected from the start: the handlers are attached before the
        // console's first fetch.
        p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
        p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
        // The glob is the documented form; the predicate is the certain one,
        // because the console names the revision it holds in the query string
        // and a glob says nothing about a query string.
        p.route('**/api/opencode/live', handle);
        p.route((u) => new URL(String(u)).pathname.endsWith('/api/opencode/live'), handle);
      },
    });

    const tileValue = () => page.evaluate(() => {
      const tile = [...document.querySelectorAll('.fd-tile')].find((t) => {
        const l = t.querySelector('.fd-tile-label');
        return l && l.textContent.trim() === 'Active Agents';
      });
      const v = tile && tile.querySelector('.fd-tile-value');
      return v ? v.textContent.trim() : '';
    });

    /** Wait for a fact to become true, asking the page every half second. */
    const waitFor = async (predicate, timeoutMs) => {
      const deadline = Date.now() + timeoutMs;
      for (;;) {
        let ok = false;
        try { ok = await predicate(); } catch (e) { ok = false; }
        if (ok) return true;
        if (Date.now() >= deadline) return false;
        await page.waitForTimeout(500);
      }
    };

    await page.evaluate(() => { location.hash = '#/analytics'; }).catch(() => {});

    // Phase 1: the office holds rev-1 and one working agent.
    await waitFor(() => seen.length >= 1, 30000);
    const firstCarriedNoBoard = seen.length ? seen[0].board === null : false;
    // The console polls every seven seconds and names the revision it holds.
    await waitFor(() => seen.some((s) => s.board === 'rev-1'), 90000);
    const withheld = seen.some((s) => s.board === 'rev-1' && !s.withBoard);
    // Long enough for the console to have drawn the answer to that poll.
    await page.waitForTimeout(1500);
    const tile1 = await tileValue();

    // Phase 2: the office has moved to rev-2 and holds three working agents.
    currentRev = 'rev-2';
    working = 3;
    await waitFor(async () => (await tileValue()) === '3', 90000);
    const tile2 = await tileValue();

    return {
      ran: true,
      firstCarriedNoBoard,
      namedRev: (seen.find((s) => s.board === 'rev-1') || {}).board || null,
      withheld,
      tile1,
      tile2,
      requests: seen.length,
      errors: [...errors, ...(consoleErrors || [])],
    };
  } catch (e) {
    return {
      ran: true,
      firstCarriedNoBoard: false,
      namedRev: null,
      withheld: false,
      tile1: '',
      tile2: '',
      requests: seen.length,
      errors: [...errors, `the proof failed: ${String(e && e.message ? e.message : e)}`],
    };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}
