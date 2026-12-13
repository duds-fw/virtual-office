'use strict';
/**
 * budget_read_failure_test.js — a failed session-list collection is not a
 * measurement of zero.
 *
 * The office's token budget guard decides whether the office may spend another
 * token. It decides on the day's spend, and it collects that spend from the
 * OpenCode session list. When that collection failed, the guard was handed
 * `{ok:false, error:'session list unavailable'}` — a payload with no `today`
 * field at all — and read the missing field as zero: the day's spend became
 * 0 and every per-role cap became 0, so the office allowed a tick on a budget
 * nobody had measured.
 *
 *   AC1  a failed collection is reported as a failed read, not as a measured zero
 *   AC2  the day's budget decision is made on the last measured figure, not on zero
 *   AC3  the per-role cap is decided on the last measured figure, not on zero
 *   AC4  the tick prompt's figure says unknown, not a measured zero
 *
 * The office under test is an isolated one: its own state directory, port and
 * credential. The OpenCode CLI is a stub whose session list can be made to
 * fail, so the office under test spends nothing and the failure is exact. The
 * live office is never touched.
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
const STATE = prepareState('/tmp/agency-budget-read-failure-test');

const STUBS = '/tmp/agency-budget-read-stubs';
const FAIL_MARKER = path.join(STUBS, 'session-list-fails');
const SESSIONS_FILE = path.join(STUBS, 'sessions.json');
const CALL_LOG = path.join(STUBS, 'session-list-calls.log');

// The budgets the isolated office runs under. Both are below the stub's spend,
// so an office that reads the spend correctly refuses to tick, and an office
// that reads it as zero lets the tick through. The difference between the two
// is the defect.
const DAILY_BUDGET = 1000;   // OFFICE_DAILY_TOKEN_BUDGET
const ROLE_BUDGET = 1000;    // AGENCY_ROLE_TOKEN_BUDGET
const AUTOPILOT_SPEND = 2200; // the lead's session — the lead is never capped
const DEVOPS_SPEND = 1200;    // a DevOps session — capped at ROLE_BUDGET
const TOTAL_SPEND = AUTOPILOT_SPEND + DEVOPS_SPEND;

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

/** A port nothing is listening on. */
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
 * The OpenCode CLI is replaced by a script whose session list can be made to
 * fail. Every other call is answered with something the office cannot use, so
 * the office under test spends nothing and never selects a model. The call log
 * records whether each session-list collection succeeded and when: the office
 * caches a good list for a minute, so the test has to know when the last good
 * collection was before it can watch the next one fail.
 */
function writeStubs() {
  fs.mkdirSync(STUBS, { recursive: true });
  const opencode = path.join(STUBS, 'opencode');
  fs.writeFileSync(opencode, [
    '#!/bin/sh',
    'case "$*" in',
    '  *session.list*)',
    '    if [ -f "$BUDGET_STUB_FAIL" ]; then',
    '      printf \'%s FAIL\\n\' "$(date +%s)" >> "$BUDGET_STUB_LOG"',
    '      printf \'stub: the session list is unavailable\\n\' >&2',
    '      exit 1',
    '    fi',
    '    printf \'%s OK\\n\' "$(date +%s)" >> "$BUDGET_STUB_LOG"',
    '    cat "$BUDGET_STUB_SESSIONS"',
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
  fs.writeFileSync(mmx, '#!/bin/sh\nprintf \'{"model_remains":[]}\n\'\nexit 0\n');
  fs.chmodSync(mmx, 0o755);

  // Two sessions of the office's own autopilot, so the day has a real spend:
  // the lead's own session (the lead is never capped) and a DevOps session
  // (capped at ROLE_BUDGET, so the per-role decision has something to decide).
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify([
    {
      id: 'ses_stub_autopilot',
      title: 'stub autopilot session',
      agent: 'orchestrator',
      cost: 2.5,
      time: { updated: Date.now() },
      tokens: { input: 1500, output: 700, reasoning: 0, cache: { read: 0 } },
    },
    {
      id: 'ses_stub_devops',
      parentID: 'ses_stub_autopilot',
      title: 'stub devops session',
      agent: 'devops',
      cost: 0,
      time: { updated: Date.now() },
      tokens: { input: 900, output: 300, reasoning: 0, cache: { read: 0 } },
    },
  ]));

  fs.writeFileSync(CALL_LOG, '');
  // F-19: the office drops to nobody when root, so stub bins and their
  // data/log files must be accessible to uid 65534.
  fs.chmodSync(STUBS, 0o777);
  fs.chmodSync(opencode, 0o755);
  fs.chmodSync(mmx, 0o755);
  fs.chmodSync(SESSIONS_FILE, 0o666);
  fs.chmodSync(CALL_LOG, 0o666);
  return { opencode, mmx };
}

/** When the office last collected the session list successfully (epoch ms). */
function lastGoodCollection() {
  try {
    const lines = fs.readFileSync(CALL_LOG, 'utf8').split('\n').filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      const [ts, verdict] = lines[i].trim().split(/\s+/);
      if (verdict === 'OK') return Number(ts) * 1000;
    }
  } catch (e) { /* no log yet */ }
  return 0;
}

/**
 * The tick prompt's figure, from the office's own module.
 *
 * The figure is a pure function of the budget decision, so it is read from the
 * module the office itself runs — in a child process, so the office's timers
 * and its state stay where they belong.
 */
function helperFigure(tb) {
  return new Promise((resolve) => {
    const code = `const o=require(${JSON.stringify(path.join(ROOT, 'server.js'))});` +
      `process.stdout.write(String(o.tokenSpendFigure(${JSON.stringify(tb)})));`;
    const child = spawn(process.execPath, ['-e', code], {
      cwd: ROOT,
      env: { ...process.env, AGENCY_STATE_DIR: STATE, PORT: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    child.stdout.on('data', (c) => { out += c; });
    child.on('error', () => resolve(''));
    child.on('close', () => resolve(out.trim()));
  });
}

(async () => {
  let child = null;
  try {
    const stubs = writeStubs();
    // The office under test bills against its own autopilot session.
    fs.writeFileSync(path.join(STATE, 'autopilot_session.json'),
      JSON.stringify({ sessionID: 'ses_stub_autopilot' }));
    // The collection fails from the first moment of the office's life.
    fs.writeFileSync(FAIL_MARKER, 'fail');

    const PORT = await freePort();
    const baseUrl = `http://127.0.0.1:${PORT}`;
    let childUp = false;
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
        BUDGET_STUB_FAIL: FAIL_MARKER,
        BUDGET_STUB_LOG: CALL_LOG,
        BUDGET_STUB_SESSIONS: SESSIONS_FILE,
        OFFICE_DAILY_TOKEN_BUDGET: String(DAILY_BUDGET),
        AGENCY_ROLE_TOKEN_BUDGET: String(ROLE_BUDGET),
      },
      stdio: 'ignore',
    });
    for (let i = 0; i < 40 && !childUp; i++) {
      await sleep(250);
      // The console page is exempt from the credential check; the API is not.
      const up = await request(`${baseUrl}/`, 1500);
      if (up.status === 200) childUp = true;
    }
    const token = isolatedOwnerToken();
    const headers = token ? { 'X-Agency-Token': token } : null;

    if (!childUp) {
      fail++;
      console.log('  FAIL  the office under test came up :: it did not');
    } else if (!token) {
      fail++;
      console.log('  FAIL  the office under test came up :: it has no owner credential');
    } else {
      // ------------------------------------------------------------------ AC1
      console.log('\nAC1  a failed collection is reported as a failed read, not as a measured zero');
      const first = await request(`${baseUrl}/api/agency/tokens`, 30000, headers);
      const f1 = first.json || {};
      check('the tokens route answers', first.status === 200, `status ${first.status}`);
      check('the failed read is reported as failed', f1.ok === false, `ok ${f1.ok}`);
      check('the failed read is reported as stale', f1.stale === true, `stale ${f1.stale}`);
      check('the failed read is reported as not read', f1.readOk === false, `readOk ${f1.readOk}`);
      check('the figure is marked as a floor', f1.spentTodayIsFloor === true);
      check('the failure names itself', !!(f1.usage && f1.usage.error === 'session list unavailable'),
        f1.usage ? String(f1.usage.error) : 'no usage');
      check('the failure carries the floor it enforces', !!(f1.usage && f1.usage.floor),
        f1.usage ? JSON.stringify(f1.usage.floor) : 'no usage');

      // ------------------------------------------------------------------ AC2
      console.log('\nAC2  the day\'s budget decision is made on the last measured figure, not on zero');
      // The collection works again: the office measures the day.
      fs.unlinkSync(FAIL_MARKER);
      const measured = await request(`${baseUrl}/api/agency/tokens`, 30000, headers);
      const m = measured.json || {};
      check('a good read is reported as a good read', m.ok === true, `ok ${m.ok}`);
      check('a good read is not stale', m.stale === false, `stale ${m.stale}`);
      check('the measured figure is the measured one', m.spentToday === TOTAL_SPEND,
        `spentToday ${m.spentToday}, expected ${TOTAL_SPEND}`);
      check('an office over its daily budget refuses the tick', m.allowed === false, `allowed ${m.allowed}`);

      // The collection fails again. The office caches a good list for a minute,
      // so the test waits for that cache to lapse before it watches the next
      // collection fail.
      fs.writeFileSync(FAIL_MARKER, 'fail');
      const lastOk = lastGoodCollection();
      const waitMs = Math.max(0, (lastOk + 61000) - Date.now());
      if (waitMs > 0) await sleep(waitMs);

      const failed = await request(`${baseUrl}/api/agency/tokens`, 30000, headers);
      const f = failed.json || {};
      check('the failed read is reported as failed', f.ok === false, `ok ${f.ok}`);
      check('the failed read is reported as stale', f.stale === true, `stale ${f.stale}`);
      check('the enforced figure is the last measured one, not zero', f.spentToday === TOTAL_SPEND,
        `spentToday ${f.spentToday}, expected ${TOTAL_SPEND}`);
      check('the enforced figure is marked as a floor', f.spentTodayIsFloor === true);
      check('the office still refuses the tick on the floor', f.allowed === false, `allowed ${f.allowed}`);
      check('the failure carries the floor it enforces',
        !!(f.usage && f.usage.floor && f.usage.floor.spentToday === TOTAL_SPEND),
        f.usage && f.usage.floor ? `floor ${f.usage.floor.spentToday}` : 'no floor');

      // ------------------------------------------------------------------ AC3
      console.log('\nAC3  the per-role cap is decided on the last measured figure, not on zero');
      const cap = await request(`${baseUrl}/api/agency/capacity`, 30000, headers);
      const cj = cap.json || {};
      const roles = (cj.plan && cj.plan.roles) || [];
      const devops = roles.find((r) => r.role === 'devops_sre');
      check('the capacity route answers', cap.status === 200, `status ${cap.status}`);
      check('the capacity answer marks the figures as stale', cj.tokenFiguresStale === true,
        `tokenFiguresStale ${cj.tokenFiguresStale}`);
      check('the capped role is read on its last measured spend, not zero',
        !!(devops && devops.usedTokens === DEVOPS_SPEND),
        devops ? `usedTokens ${devops.usedTokens}, expected ${DEVOPS_SPEND}` : 'no devops_sre role');
      check('the capped role is over its cap on the floor', !!(devops && devops.exhausted === true),
        devops ? `exhausted ${devops.exhausted}` : 'no devops_sre role');
    }

    // ------------------------------------------------------------------ AC4
    console.log('\nAC4  the tick prompt\'s figure says unknown, not a measured zero');
    const stale = await helperFigure({ spentToday: TOTAL_SPEND, stale: true });
    check('the figure says the read failed', /UNKNOWN/.test(stale), stale || 'no figure');
    check('the figure names the floor it enforces', stale.includes(TOTAL_SPEND.toLocaleString()), stale || 'no figure');
    const fresh = await helperFigure({ spentToday: TOTAL_SPEND, stale: false });
    check('a good read still shows the plain figure', fresh === TOTAL_SPEND.toLocaleString(), fresh || 'no figure');
    const src = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
    check('the tick prompt goes through the figure helper',
      src.includes('token_budget_spent_today = ${tokenSpendFigure(tb)}'));
  } catch (e) {
    fail++;
    console.log(`  FAIL  the harness ran to the end :: ${String(e && e.message ? e.message : e)}`);
  } finally {
    if (child) child.kill('SIGTERM');
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
