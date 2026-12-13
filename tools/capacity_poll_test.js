'use strict';
/**
 * capacity_poll_test.js — the dashboard's poll reads the figures the office
 * has collected.
 *
 * The console polls GET /api/agency/capacity every twenty seconds. The route
 * answered it through the budget check — the helper that decides whether the
 * office may spend another token — and that helper asks for a fresh session
 * list. Every poll therefore collected the session list again, spawning an
 * OpenCode CLI process each time, for figures that change a few times a day.
 *
 *   AC1  the reader's poll does not collect the session list afresh
 *   AC2  a decision still asks for a fresh list
 *   AC3  the reader still gets the day's figures
 *   AC4  the console, in a real browser: its own poll does not make the office
 *        collect the session list afresh
 *
 * The office under test is an isolated one: its own state directory, port and
 * credential. The OpenCode CLI is a stub that counts how often it was asked
 * for the session list, so the office under test spends nothing and the count
 * is exact. The live office is never touched.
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
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-capacity-poll-test');

const STUBS = '/tmp/agency-capacity-poll-stubs';
const CALL_LOG = path.join(STUBS, 'session-list-calls.log');
const SESSIONS_FILE = path.join(STUBS, 'sessions.json');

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

/** A POST with a JSON body. */
function postJson(url, body, timeoutMs = 10000, headers = null) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (r) => { if (!settled) { settled = true; resolve(r); } };
    const payload = JSON.stringify(body || {});
    const req = http.request(url, {
      method: 'POST',
      timeout: timeoutMs,
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload), ...(headers || {}) },
    }, (res) => {
      let raw = '';
      res.on('data', (c) => { raw += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(raw); } catch (e) { json = null; }
        done({ status: res.statusCode, raw, json });
      });
    });
    req.on('error', (e) => done({ status: 0, raw: '', json: null, error: String(e.message) }));
    req.on('timeout', () => { req.destroy(); done({ status: 0, raw: '', json: null, error: 'timeout' }); });
    req.write(payload);
    req.end();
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
 * The office writes its own owner secret on first start; the API wants the full
 * token form `<principalId>.<secret>`. The secret is never printed.
 */
function isolatedOwnerToken() {
  try {
    const secret = fs.readFileSync(path.join(STATE, 'owner.secret'), 'utf8').trim();
    return secret ? `owner.${secret}` : '';
  } catch (e) {
    return '';
  }
}

/**
 * The stubs.
 *
 * The OpenCode CLI is replaced by a script that counts the calls for the
 * session list and answers them with a list the office can bill against. Every
 * other call — the router's own probe — is answered with something the office
 * cannot use, so the office under test spends nothing and never selects a
 * model. The quota reader is stubbed the same way: it is a subprocess, and the
 * point of this test is what the *office* spawns, not what the provider says.
 */
function writeStubs() {
  fs.mkdirSync(STUBS, { recursive: true });
  const opencode = path.join(STUBS, 'opencode');
  fs.writeFileSync(opencode, [
    '#!/bin/sh',
    'case "$*" in',
    '  *session.list*)',
    '    printf \'%s\\n\' "$*" >> "$CAPACITY_POLL_STUB_LOG"',
    '    cat "$CAPACITY_POLL_STUB_SESSIONS"',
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

  const mmx = path.join(STUBS, 'mmx');
  fs.writeFileSync(mmx, '#!/bin/sh\nprintf \'{"model_remains":[]}\\n\'\nexit 0\n');
  fs.chmodSync(mmx, 0o755);

  // A session the office bills against: it is the office's own autopilot
  // session, so the day's spend is a real number rather than zero.
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify([{
    id: 'ses_stub_autopilot',
    title: 'stub autopilot session',
    agent: 'orchestrator',
    cost: 2.5,
    time: { updated: Date.now() },
    tokens: { input: 1200, output: 800, reasoning: 0, cache: { read: 0 } },
  }]));

  fs.writeFileSync(CALL_LOG, '');
  // F-19: office drops to nobody when root; stubs/data must be accessible.
  fs.chmodSync(STUBS, 0o777);
  fs.chmodSync(opencode, 0o755);
  fs.chmodSync(mmx, 0o755);
  fs.chmodSync(SESSIONS_FILE, 0o666);
  fs.chmodSync(CALL_LOG, 0o666);
  return { opencode, mmx };
}

/** How often the office asked for the session list. */
function sessionListCalls() {
  try {
    return fs.readFileSync(CALL_LOG, 'utf8')
      .split('\n')
      .filter((l) => l.includes('session.list')).length;
  } catch (e) {
    return 0;
  }
}

(async () => {
  let child = null;
  try {
    const stubs = writeStubs();
    // The office under test bills against its own autopilot session.
    fs.writeFileSync(path.join(STATE, 'autopilot_session.json'),
      JSON.stringify({ sessionID: 'ses_stub_autopilot' }));

    console.log('\nAC1  the reader\'s poll does not collect the session list afresh');
    const PORT = await freePort();
    const baseUrl = `http://127.0.0.1:${PORT}`;
    let childUp = false;
    // AGENCY_CAPACITY_POLL_TEST_NO_ISOLATED_OFFICE=1 keeps the isolated office
    // from starting, so the checks that need it report FAIL, not SKIP.
    if (process.env.AGENCY_CAPACITY_POLL_TEST_NO_ISOLATED_OFFICE !== '1') {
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
          VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE: '1',
           OPENCODE_BIN: stubs.opencode,
          MMX_BIN: stubs.mmx,
          CAPACITY_POLL_STUB_LOG: CALL_LOG,
          CAPACITY_POLL_STUB_SESSIONS: SESSIONS_FILE,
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
    const headers = token ? { 'X-Agency-Token': token } : null;

    if (!childUp) {
      fail++;
      console.log('  FAIL  the reader\'s poll does not collect the session list afresh :: the isolated office did not come up');
    } else {
      check('the isolated office has a credential of its own', !!token);
      // The office collects the session list when it starts; the poll under
      // test must not collect it again.
      const before = sessionListCalls();
      const polls = [];
      for (let i = 0; i < 5; i++) {
        polls.push(await request(`${baseUrl}/api/agency/capacity`, 30000, headers));
      }
      const after = sessionListCalls();
      check('five capacity polls collect the session list at most once',
        after - before <= 1, `${after - before} collections for 5 polls (${before} before, ${after} after)`);
      check('the capacity route answers', polls.every((p) => p.status === 200),
        polls.map((p) => p.status).join(', '));

      // ------------------------------------------------------------------ AC3
      console.log('\nAC3  the reader still gets the day\'s figures');
      const plan = polls[0] && polls[0].json && polls[0].json.plan;
      check('the plan carries the day\'s spend', !!plan && plan.spentTokens > 0,
        plan ? `spentTokens ${plan.spentTokens}` : 'no plan');
      check('the plan carries the day\'s budget', !!plan && plan.dailyBudgetTokens > 0,
        plan ? `dailyBudgetTokens ${plan.dailyBudgetTokens}` : 'no plan');
      const last = polls[polls.length - 1];
      check('two polls report the same figures',
        !!plan && !!last && !!last.json && !!last.json.plan
        && last.json.plan.spentTokens === plan.spentTokens
        && last.json.plan.dailyBudgetTokens === plan.dailyBudgetTokens,
        `${plan ? plan.spentTokens : 'none'} vs ${last && last.json && last.json.plan ? last.json.plan.spentTokens : 'none'}`);

      // ------------------------------------------------------------------ AC2
      console.log('\nAC2  a decision still asks for a fresh list');
      const beforeDecision = sessionListCalls();
      await postJson(`${baseUrl}/api/agency/assign`, { taskId: 'task_that_does_not_exist' }, 30000, headers);
      const afterDecision = sessionListCalls();
      check('a decision collects the session list afresh', afterDecision - beforeDecision >= 1,
        `${afterDecision - beforeDecision} collections for one decision`);
    }

    // ------------------------------------------------------------------ AC4
    console.log('\nAC4  the console\'s own poll does not collect the session list afresh');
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
        check('the console polled the capacity route more than once',
          browser.capacityRequests >= 2, `${browser.capacityRequests} capacity requests`);
        check('the console\'s polls did not make the office collect the session list afresh',
          browser.collections <= 1, `${browser.collections} collections for ${browser.capacityRequests} capacity polls`);
        check('the console raised no error', browser.errors.length === 0, browser.errors.join(' | '));
      }
    }
  } catch (e) {
    fail++;
    console.log(`  FAIL  the harness ran to the end :: ${String(e && e.message ? e.message : e)}`);
  } finally {
    if (child) child.kill('SIGTERM');
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();

/**
 * The console, in a real browser, against the office under test.
 *
 * The console polls the capacity route every twenty seconds. The proof counts
 * the polls the console made and the collections the office made while they
 * happened: a reader that polls must not make the office collect.
 */
async function browserProof(baseUrl, token) {
  if (!ui.loadPlaywright()) return { ran: false, reason: 'no playwright' };
  if (!ui.findChromium()) return { ran: false, reason: 'no chromium' };

  let capacityRequests = 0;
  let browser = null;
  try {
    browser = await ui.launchBrowser();
    const { page, consoleErrors } = await ui.openConsole(browser, {
      baseUrl,
      token,
      onPage: (p) => {
        p.on('request', (r) => {
          if (String(r.url()).includes('/api/agency/capacity')) capacityRequests++;
        });
      },
    });

    const before = sessionListCalls();
    // The console polls every twenty seconds; two polls are about half a
    // minute of the office's own time.
    const deadline = Date.now() + 90000;
    while (Date.now() < deadline && capacityRequests < 2) {
      await page.waitForTimeout(500);
    }
    await page.waitForTimeout(1500);
    const after = sessionListCalls();

    return {
      ran: true,
      capacityRequests,
      collections: after - before,
      errors: [...(consoleErrors || [])],
    };
  } catch (e) {
    return {
      ran: true,
      capacityRequests,
      collections: 0,
      errors: [`the proof failed: ${String(e && e.message ? e.message : e)}`],
    };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}
