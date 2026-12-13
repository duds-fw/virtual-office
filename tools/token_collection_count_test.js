'use strict';
/**
 * token_collection_count_test.js — the office counts the collections it makes,
 * and reports how many of them failed.
 *
 * The office measures the day's token spend by reading the OpenCode session
 * list (`opencode api session.list`). When that read fails, the office
 * enforces the last good figure instead of a measured zero, and the answer
 * says the read failed. But the failure itself was counted nowhere: the office
 * could not say how often its own measurement failed.
 *
 *   AC1  a collection is counted when a collection really happens — a cache
 *        hit is not a collection and must not be counted
 *   AC2  with the session list unavailable, the token answer reports at least
 *        one failed collection and names the day the count belongs to
 *   AC3  with the session list present, the answer reports zero failed
 *        collections for the day it names
 *   AC4  the count survives a restart
 *   AC5  a count recorded on another day is not reported as the count of the
 *        day asked for
 *   AC6  the tick prompt names the day's collection attempts and failed
 *        collections
 *
 * Two isolated offices are used: one whose session list always fails and one
 * whose always answers. Each has its own state directory, its own port and
 * its own credential, and the OpenCode CLI is a stub, so the office under
 * test spends nothing and never selects a model. The live office is never
 * touched.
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
const STATE_A = prepareState('/tmp/agency-token-collections-a');
const STATE_B = prepareState('/tmp/agency-token-collections-b');

const STUBS_A = '/tmp/agency-token-collections-stubs-a';
const STUBS_B = '/tmp/agency-token-collections-stubs-b';

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** Local calendar date (YYYY-MM-DD) — the same clock the server keeps. */
function localDate(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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
 * The owner token of an isolated office.
 *
 * The office writes its own owner secret on first start; the API wants the
 * full token form `<principalId>.<secret>`. The secret is never printed.
 */
function isolatedOwnerToken(state) {
  try {
    const secret = fs.readFileSync(path.join(state, 'owner.secret'), 'utf8').trim();
    return secret ? `owner.${secret}` : '';
  } catch (e) {
    return '';
  }
}

/**
 * The stubs.
 *
 * The OpenCode CLI is replaced by a script whose session list can be made to
 * fail: the marker file decides. Every other call is answered with something
 * the office cannot use, so the office under test spends nothing and never
 * selects a model. The call log records every session-list collection, so
 * the test can tell a collection from a cache hit.
 */
function writeStubs(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const opencode = path.join(dir, 'opencode');
  fs.writeFileSync(opencode, [
    '#!/bin/sh',
    'case "$*" in',
    '  *session.list*)',
    '    if [ -f "$COLLECT_STUB_FAIL" ]; then',
    '      printf \'%s FAIL\\n\' "$(date +%s)" >> "$COLLECT_STUB_LOG"',
    '      printf \'stub: the session list is unavailable\\n\' >&2',
    '      exit 1',
    '    fi',
    '    printf \'%s OK\\n\' "$(date +%s)" >> "$COLLECT_STUB_LOG"',
    '    cat "$COLLECT_STUB_SESSIONS"',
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
  fs.writeFileSync(sessions, JSON.stringify([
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

  const log = path.join(dir, 'session-list-calls.log');
  fs.writeFileSync(log, '');
  return { opencode, mmx, sessions, log };
}

/** How many session-list collections the stub has served. */
function stubCalls(logFile) {
  try {
    return fs.readFileSync(logFile, 'utf8').split('\n').filter(Boolean).length;
  } catch (e) {
    return 0;
  }
}

/**
 * Start an isolated office.
 *
 * Its own state directory, its own port, its own credential store and its own
 * owner secret: the live office's files are not reachable from here.
 */
async function startOffice(state, stubs) {
  const port = await freePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      AGENCY_STATE_DIR: state,
      AGENCY_CREDENTIALS_FILE: path.join(state, 'credentials.json'),
      // The isolated office writes its own owner secret. Left unset it would
      // overwrite the live office's secret file.
      AGENCY_OWNER_SECRET_FILE: path.join(state, 'owner.secret'),
      VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE: '1',
       OPENCODE_BIN: stubs.opencode,
      MMX_BIN: stubs.mmx,
      COLLECT_STUB_FAIL: path.join(stubs.dir || '', 'fail'),
      COLLECT_STUB_LOG: stubs.log,
      COLLECT_STUB_SESSIONS: stubs.sessions,
    },
    stdio: 'ignore',
  });
  let up = false;
  for (let i = 0; i < 40 && !up; i++) {
    await sleep(250);
    // The console page is exempt from the credential check; the API is not.
    const r = await request(`${baseUrl}/`, 1500);
    if (r.status === 200) up = true;
  }
  const token = isolatedOwnerToken(state);
  return { child, baseUrl, up, headers: token ? { 'X-Agency-Token': token } : null };
}

/** Stop an isolated office and wait for it to be gone. */
function stopOffice(child) {
  if (!child) return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    child.on('exit', finish);
    try { child.kill('SIGTERM'); } catch (e) { finish(); }
    setTimeout(finish, 4000);
  });
}

/** The office's own usage record, as it lies on disk. */
function readUsage(state) {
  try {
    return JSON.parse(fs.readFileSync(path.join(state, 'usage.json'), 'utf8'));
  } catch (e) {
    return null;
  }
}

/**
 * A line from the office's own module.
 *
 * The tick prompt is built by the server, so the line is read from the module
 * the office itself runs — in a child process, so the office's timers and its
 * state stay where they belong.
 */
function helperLine(code) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['-e', code], {
      cwd: ROOT,
      env: { ...process.env, AGENCY_STATE_DIR: STATE_A, PORT: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    child.stdout.on('data', (c) => { out += c; });
    child.on('error', () => resolve(''));
    child.on('close', () => resolve(out.trim()));
  });
}

(async () => {
  let a = null;
  let b = null;
  try {
    const stubsA = writeStubs(STUBS_A);
    const stubsB = writeStubs(STUBS_B);
    stubsA.dir = STUBS_A;
    stubsB.dir = STUBS_B;
    // The failing office's session list is unavailable from the first moment
    // of its life; the healthy office's always answers.
    fs.writeFileSync(path.join(STUBS_A, 'fail'), 'fail');

    // ------------------------------------------------------------------ AC2
    console.log('\nAC2  a failed collection is counted, and the count names its day');
    a = await startOffice(STATE_A, stubsA);
    if (!a.up) {
      fail++;
      console.log('  FAIL  the failing office came up :: it did not');
    } else if (!a.headers) {
      fail++;
      console.log('  FAIL  the failing office came up :: it has no owner credential');
    } else {
      const r = await request(`${a.baseUrl}/api/agency/tokens`, 30000, a.headers);
      const j = r.json || {};
      const c = j.collections || {};
      check('the failed read is reported as failed and counts the failed collection',
        r.status === 200 && j.ok === false && j.stale === true && Number(c.failures) >= 1,
        `status ${r.status}, ok ${j.ok}, stale ${j.stale}, failures ${c.failures}`);
      check('the answer carries the day\'s collection counters',
        typeof c.day === 'string' && Number.isFinite(c.attempts) && Number.isFinite(c.failures),
        JSON.stringify(c));
      check('a real collection is counted as an attempt', Number(c.attempts) >= 1,
        `attempts ${c.attempts}`);
      check('the count names the day it belongs to', c.day === localDate(),
        `day ${c.day}, expected ${localDate()}`);
    }

    // ------------------------------------------------------------------ AC1
    console.log('\nAC1  a collection is counted when a collection really happens');
    b = await startOffice(STATE_B, stubsB);
    if (!b.up) {
      fail++;
      console.log('  FAIL  the healthy office came up :: it did not');
    } else if (!b.headers) {
      fail++;
      console.log('  FAIL  the healthy office came up :: it has no owner credential');
    } else {
      const first = await request(`${b.baseUrl}/api/agency/tokens`, 30000, b.headers);
      const c1 = (first.json || {}).collections || {};
      const calls1 = stubCalls(stubsB.log);
      // The office caches a good list for a minute, so this second read is
      // served from the cache: no collection happens, and none is counted.
      const second = await request(`${b.baseUrl}/api/agency/tokens`, 30000, b.headers);
      const c2 = (second.json || {}).collections || {};
      const calls2 = stubCalls(stubsB.log);
      check('a cache hit is not counted as a collection',
        Number.isFinite(c1.attempts) && Number.isFinite(c2.attempts) &&
        c2.attempts === c1.attempts && calls2 === calls1,
        `attempts ${c1.attempts} -> ${c2.attempts}, session-list calls ${calls1} -> ${calls2}`);

      // ------------------------------------------------------------------ AC3
      console.log('\nAC3  a healthy read reports no failed collection for the day it names');
      check('the healthy read counts the collection it made', Number(c1.attempts) >= 1,
        `attempts ${c1.attempts}`);
      check('the healthy read reports zero failed collections for the day it names',
        c1.day === localDate() && Number(c1.failures) === 0,
        `day ${c1.day}, failures ${c1.failures}`);
    }

    // ------------------------------------------------------------------ AC4
    console.log('\nAC4  the count survives a restart');
    const before = Number(((a.up && a.headers) ? 1 : 0) && 0) || 0;   // placeholder, set below
    const usageBefore = readUsage(STATE_A);
    const reached = Number((usageBefore && usageBefore.collections && usageBefore.collections.failures) || 0);
    await stopOffice(a.child);
    a = await startOffice(STATE_A, stubsA);
    if (!a.up) {
      fail++;
      console.log('  FAIL  the restarted office came up :: it did not');
    } else if (!a.headers) {
      fail++;
      console.log('  FAIL  the restarted office came up :: it has no owner credential');
    } else {
      const r = await request(`${a.baseUrl}/api/agency/tokens`, 30000, a.headers);
      const c = (r.json || {}).collections || {};
      check('the failed-collection count survives a restart',
        reached >= 1 && Number(c.failures) >= reached,
        `before ${reached}, after ${c.failures}`);
      const usage = readUsage(STATE_A);
      const onDisk = (usage && usage.collections) || {};
      check('the count is kept in the office\'s own usage record',
        reached >= 1 && Number(onDisk.failures) >= reached && onDisk.day === localDate(),
        `on disk: ${JSON.stringify(onDisk)}`);
    }

    // ------------------------------------------------------------------ AC5
    console.log('\nAC5  a count from another day is not the count of the day asked for');
    await stopOffice(b.child);
    const yesterday = localDate(Date.now() - 24 * 60 * 60 * 1000);
    // A usage record from another day: yesterday's counts, today's date.
    fs.writeFileSync(path.join(STATE_B, 'usage.json'), JSON.stringify({
      date: localDate(),
      stepsToday: 0,
      queuedStepsToday: 0,
      tickTimestamps: [],
      queuedTickTimestamps: [],
      lastTickAt: 0,
      refusals: {},
      refusalLog: [],
      lastRefusal: null,
      collections: { day: yesterday, attempts: 9, failures: 7, lastError: 'a failure from another day', lastFailureAt: 1 },
    }, null, 2));
    b = await startOffice(STATE_B, stubsB);
    if (!b.up || !b.headers) {
      fail++;
      console.log('  FAIL  the restarted healthy office came up :: it did not');
    } else {
      const r = await request(`${b.baseUrl}/api/agency/tokens`, 30000, b.headers);
      const c = (r.json || {}).collections || {};
      check('a count recorded on another day is not reported as the count of the day asked for',
        c.day === localDate() && c.day !== yesterday && Number(c.failures) === 0,
        `day ${c.day}, failures ${c.failures}, yesterday ${yesterday}`);
    }

    // ------------------------------------------------------------------ AC6
    console.log('\nAC6  the tick prompt names the day\'s attempts and failed collections');
    const line = await helperLine(
      `const o=require(${JSON.stringify(path.join(ROOT, 'server.js'))});` +
      `process.stdout.write(String(o.tokenCollectionFigure({day:'2026-11-27',attempts:42,failures:1})));`);
    check('the tick prompt names the day\'s attempts and failed collections',
      line === 'token_collections = 42 attempted, 1 failed (day 2026-11-27)',
      line || 'no line');
    const src = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
    check('the tick prompt carries the collections line',
      src.includes('tokenCollectionFigure(tb.collections)'),
      'the prompt does not call the collections figure');
  } catch (e) {
    fail++;
    console.log(`  FAIL  the harness ran to the end :: ${String(e && e.message ? e.message : e)}`);
  } finally {
    if (a) await stopOffice(a.child);
    if (b) await stopOffice(b.child);
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
