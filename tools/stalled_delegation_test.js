'use strict';
/**
 * stalled_delegation_test.js — the stall deadline is a statement about silence,
 * not about age.
 *
 * The defect (2026-12-02): `recoverStalledDelegations` in server.js measured its
 * five-minute deadline from a delegation's CREATION time, so a delegate that was
 * still working when the deadline passed was interrupted mid-flight — that is how
 * the office lost a delegate's board writes. The fix measures the deadline from
 * the delegation's last activity (`lastActivityAt`: time.updated, falling back
 * to time.created), the same signal the run reaper reads.
 *
 *   AC1  a delegation of the autopilot root that was active ten seconds ago
 *        survives, however old the delegation is
 *   AC2  a delegation of the autopilot root that has been silent for half an
 *        hour is released
 *   AC3  a delegation that already reported an outcome is left alone
 *   AC4  a delegation of another root is left alone
 *   AC5  a delegation released once is not released twice
 *   AC6  the recovery says how many delegations it released
 *
 * The office under test is an isolated one: its own state directory and its own
 * stub of the OpenCode CLI. The live office is never touched, the live host is
 * never asked.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-stalled-delegation-test');
const STUB_DIR = '/tmp/agency-stalled-delegation-stubs';

const HUMAN_ROOT = 'ses_human';                   // ACTIVE_SESSION_ID — the owner's chat root
const AUTOPILOT_ROOT = 'ses_autopilot';           // state/autopilot_session.json
const BUSY = 'ses_busy';                          // old, but active ten seconds ago
const IDLE = 'ses_idle';                          // silent for half an hour
const DONE = 'ses_done';                          // already reported back
const FOREIGN_ROOT = 'ses_foreign';               // the other office's root
const FOREIGN_DELEGATION = 'ses_foreign_delegation';
const HUMAN_DELEGATION = 'ses_human_delegation';  // a delegation of the owner's root

const MINUTE = 60 * 1000;

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/**
 * The host's sessions, as the office under test reads them.
 *
 * The busy delegate is half an hour old and was active ten seconds ago; the idle
 * one is half an hour old and has been silent for all of it. Only the second has
 * stalled — and the deadline is five minutes, so both are well past the age the
 * old code would have measured.
 */
function sessionRows() {
  const now = Date.now();
  const old = now - 30 * MINUTE;
  const row = (id, extra) => Object.assign({
    id, title: id, agent: 'orchestrator', time: { created: now, updated: now },
  }, extra || {});
  return [
    row(HUMAN_ROOT, { title: "owner's chat session" }),
    row(AUTOPILOT_ROOT, { title: 'Virtual Office Autopilot' }),
    row(BUSY, { parentID: AUTOPILOT_ROOT, agent: 'build', time: { created: old, updated: now - 10 * 1000 } }),
    row(IDLE, { parentID: AUTOPILOT_ROOT, agent: 'devops', time: { created: old, updated: old } }),
    row(DONE, { parentID: AUTOPILOT_ROOT, agent: 'qa', outcome: 'succeeded', time: { created: old, updated: old } }),
    row(FOREIGN_ROOT, { title: 'Virtual Office Autopilot' }),
    row(FOREIGN_DELEGATION, { parentID: FOREIGN_ROOT, agent: 'build', time: { created: old, updated: old } }),
    row(HUMAN_DELEGATION, { parentID: HUMAN_ROOT, agent: 'build', time: { created: old, updated: old } }),
  ];
}

/**
 * The stub of the OpenCode CLI: the host of the office under test.
 *
 * It answers a row by id, the children of a session by parent, the shared window
 * for everything else, and it records every interrupt by session id — so a
 * harness can see exactly which delegate the office released.
 */
function writeStubs(dir) {
  const rows = sessionRows();
  const sessionsDir = path.join(dir, 'sessions');
  const childrenDir = path.join(dir, 'children');
  fs.mkdirSync(sessionsDir, { recursive: true });
  fs.mkdirSync(childrenDir, { recursive: true });
  for (const r of rows) fs.writeFileSync(path.join(sessionsDir, `${r.id}.json`), JSON.stringify(r));
  const children = new Map();
  for (const r of rows) {
    // Every session answers for its children, an empty list included.
    if (!children.has(r.id)) children.set(r.id, []);
    if (!r.parentID) continue;
    if (!children.has(r.parentID)) children.set(r.parentID, []);
    children.get(r.parentID).push(r);
  }
  for (const [parent, kids] of children) {
    fs.writeFileSync(path.join(childrenDir, `${parent}.json`), JSON.stringify(kids));
  }
  const window = path.join(dir, 'window.json');
  fs.writeFileSync(window, JSON.stringify(rows));
  const calls = path.join(dir, 'calls.log');
  const interrupts = path.join(dir, 'interrupts.log');
  fs.writeFileSync(calls, '');
  fs.writeFileSync(interrupts, '');
  const opencode = path.join(dir, 'opencode');
  fs.writeFileSync(opencode, [
    '#!/bin/sh',
    '# Every call is logged, so a harness can see what the office asked for.',
    'echo "$*" >> "$STUB_CALLS"',
    'cmd="$2"; sid=""; pid=""',
    'for a in "$@"; do',
    '  case "$a" in',
    '    sessionID=*) sid="${a#sessionID=}" ;;',
    '    parentID=*) pid="${a#parentID=}" ;;',
    '  esac',
    'done',
    'case "$cmd" in',
    '  session.get)',
    '    if [ -n "$sid" ] && [ -f "$STUB_SESSIONS/$sid.json" ]; then cat "$STUB_SESSIONS/$sid.json"; exit 0; fi',
    '    printf \'{}\\n\'; exit 0 ;;',
    '  session.list)',
    '    if [ -n "$pid" ]; then',
    '      if [ -f "$STUB_CHILDREN/$pid.json" ]; then cat "$STUB_CHILDREN/$pid.json"; exit 0; fi',
    '      printf \'[]\\n\'; exit 0',
    '    fi',
    '    cat "$STUB_WINDOW"; exit 0 ;;',
    '  session.interrupt)',
    '    printf \'%s\\n\' "$sid" >> "$STUB_INTERRUPTS"; exit 0 ;;',
    'esac',
    'printf \'{}\\n\'',
    'exit 0',
    '',
  ].join('\n'));
  fs.chmodSync(opencode, 0o755);
  // F-19: office drops to nobody when root; stubs/data must be accessible.
  fs.chmodSync(dir, 0o777);
  fs.chmodSync(sessionsDir, 0o777);
  fs.chmodSync(childrenDir, 0o777);
  for (const f of fs.readdirSync(sessionsDir)) fs.chmodSync(path.join(sessionsDir, f), 0o666);
  for (const f of fs.readdirSync(childrenDir)) fs.chmodSync(path.join(childrenDir, f), 0o666);
  fs.chmodSync(calls, 0o666);
  fs.chmodSync(interrupts, 0o666);
  fs.chmodSync(window, 0o666);
  return { opencode, calls, interrupts, window, sessionsDir, childrenDir };
}

/** The lines of a log file, trimmed, without the empty ones. */
function readLines(file) {
  try {
    return fs.readFileSync(file, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
  } catch (e) {
    return [];
  }
}

(async () => {
  try {
    const stubs = writeStubs(STUB_DIR);
    process.env.VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE = '1';
process.env.OPENCODE_BIN = stubs.opencode;
    process.env.ACTIVE_SESSION_ID = HUMAN_ROOT;
    process.env.STUB_CALLS = stubs.calls;
    process.env.STUB_SESSIONS = stubs.sessionsDir;
    process.env.STUB_CHILDREN = stubs.childrenDir;
    process.env.STUB_WINDOW = stubs.window;
    process.env.STUB_INTERRUPTS = stubs.interrupts;
    // The autopilot session of the office under test: a root of its own tree.
    fs.writeFileSync(path.join(STATE, 'autopilot_session.json'),
      JSON.stringify({ sessionID: AUTOPILOT_ROOT, modelKey: null, createdAt: Date.now() }, null, 2));
    const server = require(path.join(ROOT, 'server.js'));

    // ---------------------------------------------------------------- wiring
    // The office under test must really see the fixtures, or every assertion
    // below would pass on an empty collection.
    console.log('\nWIRING  the office under test reads the host it was given');
    const seenIds = (await server.officeSessions({ maxAgeMs: 0 })).map((s) => s.id);
    const asked = readLines(stubs.calls);
    check('the office collected the delegations of the autopilot root',
      seenIds.includes(BUSY) && seenIds.includes(IDLE), `ids ${seenIds.join(', ')}`);
    check('the office collected the delegation of the owner\'s chat root',
      seenIds.includes(HUMAN_DELEGATION), `ids ${seenIds.join(', ')}`);
    check('the office collected no delegation of the other office\'s',
      !seenIds.includes(FOREIGN_DELEGATION), `ids ${seenIds.join(', ')}`);
    check('the office asked the host for its own tree',
      asked.some((l) => l.includes('session.list')), `${asked.length} calls`);

    // ------------------------------------------------------------------ AC1
    console.log('\nAC1  a delegate that is still working survives');
    const first = await server.recoverStalledDelegations();
    const released = readLines(stubs.interrupts);
    check('the delegate that was active ten seconds ago was not interrupted',
      !released.includes(BUSY), `interrupts ${released.join(', ')}`);

    // ------------------------------------------------------------------ AC2
    console.log('\nAC2  a delegate that has been silent for half an hour is released');
    check('the idle delegation was interrupted', released.includes(IDLE),
      `interrupts ${released.join(', ')}`);

    // ------------------------------------------------------------------ AC3
    console.log('\nAC3  a delegation that reported back is left alone');
    check('the delegation that already had an outcome was not interrupted',
      !released.includes(DONE), `interrupts ${released.join(', ')}`);

    // ------------------------------------------------------------------ AC4
    console.log('\nAC4  a delegation of another root is left alone');
    check('the delegation of the other office\'s root was not interrupted',
      !released.includes(FOREIGN_DELEGATION), `interrupts ${released.join(', ')}`);
    check('the delegation of the owner\'s chat root was not interrupted',
      !released.includes(HUMAN_DELEGATION), `interrupts ${released.join(', ')}`);

    // ------------------------------------------------------------------ AC6
    console.log('\nAC6  the recovery says how many delegations it released');
    check('the returned count is the number of delegations released',
      typeof first.interrupted === 'number' && first.interrupted === released.length,
      `interrupted ${first.interrupted}, released ${released.length}`);
    check('the returned count is the one delegation that had stalled',
      first.interrupted === 1, `interrupted ${first.interrupted}`);

    // ------------------------------------------------------------------ AC5
    console.log('\nAC5  a delegation released once is not released twice');
    const second = await server.recoverStalledDelegations();
    const again = readLines(stubs.interrupts);
    check('the idle delegation was not interrupted a second time',
      again.filter((id) => id === IDLE).length === 1, `interrupts ${again.join(', ')}`);
    check('the second recovery interrupted nothing at all',
      again.length === released.length && second.interrupted === 0,
      `interrupts ${again.join(', ')}, interrupted ${second.interrupted}`);
  } catch (e) {
    fail++;
    console.log(`  FAIL  the harness ran to the end :: ${String(e && e.message ? e.message : e)}`);
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
