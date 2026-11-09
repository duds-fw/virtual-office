'use strict';
/**
 * test_state_test.js — a harness may not destroy the office's live state.
 *
 * The defect this guards: `tools/test-state.js` decided which directory a
 * harness may empty, and it decided wrongly for a deployment that keeps its
 * book in scratch space. The office's service names that directory in
 * `AGENCY_STATE_DIR`; a harness running inside the service's environment
 * inherits the name; and the harness emptied the directory it inherited.
 *
 * It happened: the board, the journal and the credential store of a running
 * office were wiped mid-tick, and the office re-seeded itself from nothing.
 *
 * What is checked here, each case in its own child process, because the guard
 * reads the environment once, when it loads:
 *   1. the environment never chooses the directory a harness empties;
 *   2. the office's live state is protected even when it lives under `/tmp`;
 *   3. a harness whose own default is the office's live state does not empty
 *      it — it gets scratch space of its own instead;
 *   4. a harness that claims a directory through `useStateDir()` keeps it;
 *   5. a harness may not claim the office's live state;
 *   6. a directory that is not scratch space is refused.
 *
 * The office's live state is a stand-in here — a directory under `/tmp` with
 * a book in it, named the way the service names it. Nothing in this file
 * touches the real one.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const GUARD = path.join(__dirname, 'test-state.js');
const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), 'test-state-guard-'));

/**
 * The office's live state, as a deployment that keeps its book in scratch
 * space has it: a directory under `/tmp`, named by `AGENCY_STATE_DIR`.
 */
const LIVE = path.join(SCRATCH, 'office-live');
const BOOK = path.join(LIVE, 'agency.json');
const HARNESS_DIR = path.join(SCRATCH, 'harness-dir');
const CLAIMED_DIR = path.join(SCRATCH, 'claimed-dir');
const BOOK_BODY = '{"tasks":[]}\n';

fs.mkdirSync(LIVE, { recursive: true });
fs.writeFileSync(BOOK, BOOK_BODY);

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/**
 * Run a snippet in a child process that inherits the service's environment.
 *
 * The guard captures `AGENCY_STATE_DIR` when it loads, so every case needs
 * its own process: the environment a case is judged under has to be the one
 * in place before the module is required.
 */
function runChild(script, ...args) {
  const env = { ...process.env, AGENCY_STATE_DIR: LIVE };
  const out = execFileSync(process.execPath, ['-e', script, ...args], { env, encoding: 'utf8' });
  const lines = out.trim().split('\n').filter(Boolean);
  return JSON.parse(lines[lines.length - 1]);
}

/** True when the office's book is still exactly where it was. */
function bookIntact() {
  try { return fs.readFileSync(BOOK, 'utf8') === BOOK_BODY; } catch (e) { return false; }
}

console.log('--- the environment does not choose ---');
{
  const r = runChild(
    `const { prepareState } = require(${JSON.stringify(GUARD)});
     console.log(JSON.stringify({ dir: prepareState(process.argv[1]) }));`,
    HARNESS_DIR
  );
  check('a harness empties its own default, not the inherited directory',
    r.dir === HARNESS_DIR, r.dir);
  check('the inherited directory is the office\'s live state, and survives',
    bookIntact(), BOOK);
}

console.log('--- the office\'s live state is protected where it lives ---');
{
  const r = runChild(
    `const { prepareState } = require(${JSON.stringify(GUARD)});
     console.log(JSON.stringify({ dir: prepareState(process.argv[1]) }));`,
    LIVE
  );
  check('a harness whose default is the live state is not given it',
    r.dir !== LIVE, r.dir);
  check('the live state is still there afterwards', bookIntact(), BOOK);
  check('the fallback is scratch space', r.dir.startsWith(SCRATCH) || r.dir.startsWith(os.tmpdir()), r.dir);
}

console.log('--- a harness may claim its own directory ---');
{
  const r = runChild(
    `const { prepareState, useStateDir } = require(${JSON.stringify(GUARD)});
     useStateDir(process.argv[1]);
     console.log(JSON.stringify({ dir: prepareState(process.argv[1]) }));`,
    CLAIMED_DIR
  );
  check('the claimed directory is the one the harness empties',
    r.dir === CLAIMED_DIR, r.dir);
  check('the live state is still there afterwards', bookIntact(), BOOK);
}

console.log('--- a harness may not claim the office\'s live state ---');
{
  const r = runChild(
    `const { useStateDir } = require(${JSON.stringify(GUARD)});
     try { useStateDir(process.argv[1]); console.log(JSON.stringify({ refused: false })); }
     catch (e) { console.log(JSON.stringify({ refused: true, message: e.message })); }`,
    LIVE
  );
  check('claiming the live state is refused', r.refused === true, JSON.stringify(r));
  check('the live state is still there afterwards', bookIntact(), BOOK);
}

console.log('--- only scratch space may be emptied ---');
{
  const r = runChild(
    `const { resolveStateDir } = require(${JSON.stringify(GUARD)});
     try { resolveStateDir(process.argv[1]); console.log(JSON.stringify({ refused: false })); }
     catch (e) { console.log(JSON.stringify({ refused: true, message: e.message })); }`,
    '/var/tmp/office-not-scratch'
  );
  check('a directory outside scratch space is refused', r.refused === true, JSON.stringify(r));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
