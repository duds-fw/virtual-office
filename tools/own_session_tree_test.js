'use strict';
/**
 * own_session_tree_test.js — the office sees its own sessions, not the host's window.
 *
 * The host's session list is shared: it carries the newest sixty sessions of
 * a host that runs two offices, and the office's own model-router probes push
 * this office's own sessions out of it within minutes. Measured on 2026-12-02:
 * three of the office's five sessions touched that day were outside the
 * window, 465,582 tokens of the office's own spend were never billed, and the
 * console published two of the five.
 *
 *   AC1  the office's own tree is read by name: a session of this office's
 *        that the host window does not carry is still in the collection
 *   AC2  the bill counts that session against its root, and the per-role
 *        attribution of the sessions the window already carried does not move
 *   AC3  the console's live list publishes this office's own sessions and no
 *        session of the other office's
 *   AC4  one collection reads the host at most five times
 *   AC5  the journal claims no spawn the host window does not carry
 *
 * The office under test is an isolated one: its own state directory, port,
 * credential and its own stub of the OpenCode CLI. The live office is never
 * touched and the live host is never asked.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const { prepareState, isolatedStateEnv } = require('./test-state');
const STATE = prepareState('/tmp/agency-own-session-tree-test');

const OWN_HUMAN = 'ses_own_human';            // ACTIVE_SESSION_ID — the owner's chat root
const OWN_AUTOPILOT = 'ses_own_autopilot';    // state/autopilot_session.json
const OWN_DELEGATION = 'ses_own_delegation';  // a delegation of the autopilot, OUTSIDE the window
const OWN_DELEGATION_OLD = 'ses_own_delegation_old'; // a delegation of the autopilot, inside the window
const FOREIGN_ROOT = 'ses_foreign_root';      // the other office's own root

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** A GET, as it came off the wire. */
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

/** A port nothing is listening on: the office under test gets one of its own. */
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
 * The sessions of the host, as the office under test sees them.
 *
 * The window is shared: the other office's root and its probe sessions fill
 * it, and this office's own sessions are at the end of it. One delegation of
 * this office's has already fallen out of the window — the defect.
 */
function treeRows() {
  const now = Date.now();
  const tokens = (input, output) => ({ input, output, reasoning: 0, cache: { read: 0, write: 0 } });
  const session = (id, extra) => Object.assign({
    id, title: id, agent: 'orchestrator', cost: 0,
    time: { created: now, updated: now }, tokens: tokens(0, 0),
  }, extra || {});
  const rows = [
    session(OWN_HUMAN, { title: "owner's chat session", tokens: tokens(400, 100) }),
    session(OWN_AUTOPILOT, { title: 'Virtual Office Autopilot', tokens: tokens(900, 300) }),
    session(OWN_DELEGATION, {
      parentID: OWN_AUTOPILOT, title: 'a delegation the window lost', agent: 'build', tokens: tokens(700, 200),
    }),
    session(OWN_DELEGATION_OLD, {
      parentID: OWN_AUTOPILOT, title: 'a delegation the window kept', agent: 'devops', tokens: tokens(300, 100),
    }),
    session(FOREIGN_ROOT, { title: 'Virtual Office Autopilot', tokens: tokens(4000, 1000) }),
  ];
  for (let i = 0; i < 56; i++) {
    rows.push(session(`ses_probe_${i}`, { parentID: FOREIGN_ROOT, title: `router probe ${i}`, tokens: tokens(10, 10) }));
  }
  return rows;
}

/** The host's shared window: the newest sixty sessions of the host. */
function windowRows(rows) {
  const carried = new Set([FOREIGN_ROOT, OWN_HUMAN, OWN_AUTOPILOT, OWN_DELEGATION_OLD]);
  return rows.filter((r) => carried.has(r.id) || r.id.startsWith('ses_probe_'));
}

/**
 * The stub of the OpenCode CLI.
 *
 * It answers the tree API by name — `session.get` for one row,
 * `session.list --param parentID=` for the children of one session — and the
 * shared window for everything else, and it counts every call so a collection
 * can be measured.
 */
function writeTreeStubs(dir) {
  const rows = treeRows();
  const sessionsDir = path.join(dir, 'sessions');
  const childrenDir = path.join(dir, 'children');
  fs.mkdirSync(sessionsDir, { recursive: true });
  fs.mkdirSync(childrenDir, { recursive: true });
  for (const r of rows) fs.writeFileSync(path.join(sessionsDir, `${r.id}.json`), JSON.stringify(r));
  const children = new Map();
  for (const r of rows) {
    // Every session answers for its children, an empty list included: the host
    // names the children of a session that has none.
    if (!children.has(r.id)) children.set(r.id, []);
    if (!r.parentID) continue;
    if (!children.has(r.parentID)) children.set(r.parentID, []);
    children.get(r.parentID).push(r);
  }
  for (const [parent, kids] of children) {
    fs.writeFileSync(path.join(childrenDir, `${parent}.json`), JSON.stringify(kids));
  }
  fs.writeFileSync(path.join(dir, 'window.json'), JSON.stringify(windowRows(rows)));
  const calls = path.join(dir, 'calls.log');
  fs.writeFileSync(calls, '');
  const opencode = path.join(dir, 'opencode');
  fs.writeFileSync(opencode, [
    '#!/bin/sh',
    '# Every call is counted, so one collection can be measured.',
    'echo "$*" >> "$TREE_STUB_CALLS"',
    'for a in "$@"; do',
    '  case "$a" in',
    '    sessionID=*)',
    '      f="$TREE_STUB_SESSIONS/${a#sessionID=}.json"',
    '      if [ -f "$f" ]; then cat "$f"; exit 0; fi',
    '      ;;',
    '    parentID=*)',
    '      f="$TREE_STUB_CHILDREN/${a#parentID=}.json"',
    '      if [ -f "$f" ]; then cat "$f"; exit 0; fi',
    '      ;;',
    '  esac',
    'done',
    'case "$*" in',
    '  *session.list*) cat "$TREE_STUB_WINDOW"; exit 0 ;;',
    'esac',
    'printf \'stub\\n\'',
    'exit 0',
    '',
  ].join('\n'));
  fs.chmodSync(opencode, 0o755);
  const mmx = path.join(dir, 'mmx');
  fs.writeFileSync(mmx, '#!/bin/sh\nprintf \'{"model_remains":[]}\n\'\nexit 0\n');
  fs.chmodSync(mmx, 0o755);
  // F-19: office drops to nobody when root; stubs/data must be accessible.
  fs.chmodSync(dir, 0o777);
  fs.chmodSync(sessionsDir, 0o777);
  fs.chmodSync(childrenDir, 0o777);
  for (const f of fs.readdirSync(sessionsDir)) fs.chmodSync(path.join(sessionsDir, f), 0o666);
  for (const f of fs.readdirSync(childrenDir)) fs.chmodSync(path.join(childrenDir, f), 0o666);
  fs.chmodSync(calls, 0o666);
  fs.chmodSync(path.join(dir, 'window.json'), 0o666);
  return { opencode, mmx, calls, dir, sessionsDir, childrenDir, window: path.join(dir, 'window.json') };
}

/** The host calls the stub has answered so far. */
function callCount(file) {
  try {
    return fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).length;
  } catch (e) {
    return 0;
  }
}

/** The owner token of the isolated office. The secret is never printed. */
function isolatedOwnerToken(state) {
  try {
    const secret = fs.readFileSync(path.join(state, 'owner.secret'), 'utf8').trim();
    return secret ? `owner.${secret}` : '';
  } catch (e) {
    return '';
  }
}

/** The journal of the isolated office, as its records. */
function journalRecords(state) {
  try {
    return fs.readFileSync(path.join(state, 'activity.jsonl'), 'utf8')
      .split('\n').filter((l) => l.trim())
      .map((l) => { try { return JSON.parse(l); } catch (e) { return null; } })
      .filter(Boolean);
  } catch (e) {
    return [];
  }
}

(async () => {
  let child = null;
  try {
    // The office under test, in this process: the stub is the host.
    const stubs = writeTreeStubs('/tmp/agency-own-session-tree-stubs');
    process.env.VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE = '1';
process.env.OPENCODE_BIN = stubs.opencode;
    process.env.MMX_BIN = stubs.mmx;
    process.env.ACTIVE_SESSION_ID = OWN_HUMAN;
    process.env.TREE_STUB_CALLS = stubs.calls;
    process.env.TREE_STUB_SESSIONS = stubs.sessionsDir;
    process.env.TREE_STUB_CHILDREN = stubs.childrenDir;
    process.env.TREE_STUB_WINDOW = stubs.window;
    // The autopilot session of the office under test: a root of its own tree.
    fs.writeFileSync(path.join(STATE, 'autopilot_session.json'),
      JSON.stringify({ sessionID: OWN_AUTOPILOT, modelKey: null, createdAt: Date.now() }, null, 2));
    const server = require(path.join(ROOT, 'server.js'));

    // ------------------------------------------------------------------ AC1
    console.log('\nAC1  the office\'s own tree is read by name');
    check('the host window does not carry the delegation the office lost',
      !windowRows(treeRows()).some((r) => r.id === OWN_DELEGATION));
    check('the office exports its own session collection', typeof server.officeSessions === 'function');
    const own = await server.officeSessions({ maxAgeMs: 0 });
    const ids = own.map((s) => s.id);
    check('a session of the office\'s own that the host window does not carry is in the collection',
      ids.includes(OWN_DELEGATION), `ids ${ids.join(', ')}`);
    check('the collection holds the office\'s own sessions and no one else\'s',
      !ids.some((id) => id.startsWith('ses_probe') || id === FOREIGN_ROOT), `ids ${ids.join(', ')}`);

    // ------------------------------------------------------------------ AC4
    console.log('\nAC4  one collection reads the host at most five times');
    const before = callCount(stubs.calls);
    await server.officeSessions({ maxAgeMs: 0 });
    const spent = callCount(stubs.calls) - before;
    check('one collection reads the host at most five times', spent > 0 && spent <= 5, `${spent} calls`);
    const afterCollection = callCount(stubs.calls);
    await server.officeSessions();
    check('a reader inside the cadence reads the collection that was made',
      callCount(stubs.calls) === afterCollection, `${callCount(stubs.calls) - afterCollection} extra calls`);

    // ------------------------------------------------------------------ AC2
    console.log('\nAC2  the bill counts the session the window lost');
    const scope = isolatedStateEnv('/tmp/agency-own-session-tree-scope', process.env, { copyLiveState: false });
    fs.writeFileSync(path.join(scope.dir, 'autopilot_session.json'),
      JSON.stringify({ sessionID: OWN_AUTOPILOT, modelKey: null, createdAt: Date.now() }, null, 2));
    const scopeStubs = writeTreeStubs('/tmp/agency-own-session-tree-scope-stubs');
    const PORT = await freePort();
    const baseUrl = `http://127.0.0.1:${PORT}`;
    child = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
      cwd: ROOT,
      env: {
        ...scope.env,
        PORT: String(PORT),
        HOST: '127.0.0.1',
        VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE: '1',
         OPENCODE_BIN: scopeStubs.opencode,
        MMX_BIN: scopeStubs.mmx,
        TREE_STUB_CALLS: scopeStubs.calls,
        TREE_STUB_SESSIONS: scopeStubs.sessionsDir,
        TREE_STUB_CHILDREN: scopeStubs.childrenDir,
        TREE_STUB_WINDOW: scopeStubs.window,
        ACTIVE_SESSION_ID: OWN_HUMAN,
      },
      stdio: 'ignore',
    });
    let up = false;
    for (let i = 0; i < 40 && !up; i++) {
      await new Promise((r) => setTimeout(r, 250));
      const probe = await request(`${baseUrl}/`, 1500);
      if (probe.status === 200) up = true;
    }
    if (!up) {
      fail++;
      console.log('  FAIL  the stubbed office came up :: the isolated office did not come up');
    } else {
      const token = isolatedOwnerToken(scope.dir);
      const headers = token ? { 'X-Agency-Token': token } : null;
      check('the stubbed office has a credential of its own', !!token);
      // The first live request collects the office's own tree.
      const live = await request(`${baseUrl}/api/opencode/live`, 120000, headers);
      const payload = live.json || {};
      const usage = (payload.tokens && payload.tokens.usage) || {};
      const byRole = Array.isArray(usage.byRole) ? usage.byRole : [];
      const roleTokens = (key) => {
        const r = byRole.find((x) => x.matrixRole === key);
        return r ? r.tokens : null;
      };
      check('the bill counts the session the host window lost', usage.total === 3000, `total ${usage.total}`);
      const lost = (usage.bySession || []).find((s) => s.id === OWN_DELEGATION);
      check('the lost session is charged to the root it descends from',
        !!lost && lost.tokens === 900 && lost.root === 'autopilot',
        lost ? `tokens ${lost.tokens}, root ${lost.root}` : 'not in the bill');
      check('the lost session is billed to the role that ran it',
        roleTokens('software_engineer') === 900, `${roleTokens('software_engineer')}`);
      check('the attribution of the sessions the window carried does not change',
        roleTokens('devops_sre') === 400 && roleTokens('orchestrator_lead') === 1200
        && roleTokens('orchestrator') === 500,
        `devops_sre ${roleTokens('devops_sre')}, orchestrator_lead ${roleTokens('orchestrator_lead')}, orchestrator ${roleTokens('orchestrator')}`);

      // ---------------------------------------------------------------- AC3
      console.log('\nAC3  the console publishes this office\'s own sessions');
      const liveIds = (Array.isArray(payload.sessions) ? payload.sessions : []).map((s) => s.id);
      check('the live list publishes the office\'s own sessions',
        [OWN_HUMAN, OWN_AUTOPILOT, OWN_DELEGATION, OWN_DELEGATION_OLD].every((id) => liveIds.includes(id)),
        `ids ${liveIds.join(', ')}`);
      check('the live list publishes no session of the other office\'s',
        !liveIds.some((id) => String(id).startsWith('ses_probe') || id === FOREIGN_ROOT),
        `ids ${liveIds.join(', ')}`);
      check('the live list is at most thirty sessions', liveIds.length <= 30, `${liveIds.length} sessions`);

      // ---------------------------------------------------------------- AC5
      console.log('\nAC5  the journal claims no spawn the window does not carry');
      await request(`${baseUrl}/api/agency/health`, 120000, headers);
      const spawns = journalRecords(scope.dir).filter((e) => e.type === 'subagent.spawned');
      check('the journal claims no spawn for a session the host window does not carry',
        !spawns.some((e) => e.sessionId === OWN_DELEGATION),
        `spawns ${spawns.map((e) => e.sessionId).join(', ')}`);
      check('the journal still claims the spawn the host window does carry',
        spawns.some((e) => e.sessionId === OWN_DELEGATION_OLD),
        `spawns ${spawns.map((e) => e.sessionId).join(', ')}`);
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
