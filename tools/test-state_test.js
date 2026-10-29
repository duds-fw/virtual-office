'use strict';
/**
 * Focused check for the guard that keeps the harnesses off live state.
 *
 * A harness starts by emptying the state directory it works in. That
 * directory is named by an environment variable, and the office's service sets
 * that variable to the office's own live state — so an unguarded harness
 * deletes the board, the journal, the books and the credential store.
 *
 * This check proves the guard holds:
 *
 *   - scratch space is accepted; everything else is refused
 *   - the office's live state is refused wherever it lives: the site profile's
 *     state directory, the checkout's own `state/`, and the directory the
 *     service names in `AGENCY_STATE_DIR`
 *   - a directory that holds a live directory, or lives inside one, is refused
 *     as well
 *   - a harness whose environment names live state falls back to its own
 *     scratch directory, says so, and leaves the live state alone
 *   - the office's modules are pointed at scratch state, credentials included
 *   - an office a tool starts for itself keeps its own state and its own
 *     credentials, so it can neither read nor write the live ones
 *
 * The office's real state is never the thing under test: a stand-in directory
 * outside scratch space stands in for it. A regression in the guard therefore
 * costs the stand-in, not the board.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const {
  prepareState,
  resolveStateDir,
  liveStateDirs,
  isScratch,
  effectiveStateDir,
  isolatedStateEnv,
} = require('./test-state');

/** The directory that stands in for the office's live state. */
const STANDIN = path.join(ROOT, '.tmp-test-state-live');
const SCRATCH = '/tmp/agency-guard-check';

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** The message the guard refuses with, or '' when it accepted the directory. */
function refusal(dir, liveDirs) {
  try {
    resolveStateDir(dir, liveDirs);
    return '';
  } catch (e) {
    return e.message;
  }
}

/** The stand-in live state, with a sentinel and a credential store in it. */
function buildStandin() {
  fs.rmSync(STANDIN, { recursive: true, force: true });
  fs.mkdirSync(path.join(STANDIN, 'inner'), { recursive: true, mode: 0o700 });
  fs.writeFileSync(path.join(STANDIN, 'board.json'), '{"tasks":[]}', { mode: 0o600 });
  fs.writeFileSync(path.join(STANDIN, 'credentials.json'), '{"principals":{}}', { mode: 0o600 });
}

const ambientStateDir = process.env.AGENCY_STATE_DIR;
const ambientCredentials = process.env.AGENCY_CREDENTIALS_FILE;
const ambientOwnerSecret = process.env.AGENCY_OWNER_SECRET_FILE;
// The office's real state directory, resolved before this check moves the
// environment onto scratch.
const liveDir = effectiveStateDir({ AGENCY_STATE_DIR: ambientStateDir });

try {
  buildStandin();

  // ------------------------------------------------------------------- AC1
  console.log('\nAC1  scratch space is accepted, live state is refused');

  check('scratch space is accepted', resolveStateDir(SCRATCH) === path.resolve(SCRATCH));
  check('a directory inside scratch space is scratch', isScratch(SCRATCH));
  check('the scratch root itself is not scratch', !isScratch(path.resolve('/tmp')));
  check('the office\'s live state is not scratch', !isScratch(effectiveStateDir()));

  const live = liveStateDirs();
  check('the live state directories are known', live.length >= 1, JSON.stringify(live));
  for (const dir of live) {
    check(`live state is refused: ${dir}`, refusal(dir, live).includes('live state'));
    check(`a directory inside live state is refused: ${dir}`,
      refusal(path.join(dir, 'inner'), live).includes('live state'));
  }
  check('a directory that holds live state is refused',
    refusal(ROOT, live).includes('live state'), refusal(ROOT, live));

  // ------------------------------------------------------------------- AC2
  console.log('\nAC2  the environment cannot make live state destroyable');

  // The stand-in is named by the environment exactly the way the service names
  // the office's own state: a directory that is not scratch space.
  process.env.AGENCY_STATE_DIR = STANDIN;
  const warned = [];
  const warn = console.warn;
  console.warn = (m) => warned.push(String(m));
  let chosen = '';
  try {
    chosen = prepareState(SCRATCH);
  } finally {
    console.warn = warn;
  }

  check('the harness falls back to its own scratch directory', chosen === path.resolve(SCRATCH), chosen);
  check('the fallback is reported', warned.some((m) => m.includes('live state')), warned.join(' | '));
  check('the live state the environment named is still there',
    fs.existsSync(path.join(STANDIN, 'board.json')));
  check('the live state the environment named still holds its credential store',
    fs.existsSync(path.join(STANDIN, 'credentials.json')));

  // ------------------------------------------------------------------- AC3
  console.log('\nAC3  the office\'s modules are pointed at scratch state');

  check('the state directory points at scratch', process.env.AGENCY_STATE_DIR === path.resolve(SCRATCH),
    process.env.AGENCY_STATE_DIR);
  check('the credential store points into the scratch directory',
    process.env.AGENCY_CREDENTIALS_FILE === path.join(path.resolve(SCRATCH), 'credentials.json'),
    process.env.AGENCY_CREDENTIALS_FILE);
  check('the owner secret points into the scratch directory',
    process.env.AGENCY_OWNER_SECRET_FILE === path.join(path.resolve(SCRATCH), 'owner.secret'),
    process.env.AGENCY_OWNER_SECRET_FILE);

  fs.writeFileSync(path.join(SCRATCH, 'stale.json'), '{}');
  prepareState(SCRATCH);
  check('the scratch directory is emptied before the run',
    !fs.existsSync(path.join(SCRATCH, 'stale.json')));
  check('the scratch directory exists after the run', fs.existsSync(SCRATCH));

  // ------------------------------------------------------------------- AC4
  console.log('\nAC4  an office a tool starts keeps its own state and credentials');

  const isolated = isolatedStateEnv('/tmp/ui-verify-guard-check', { ...process.env, AGENCY_STATE_DIR: STANDIN });
  check('the office starts against scratch space', isScratch(isolated.dir), isolated.dir);
  check('the office reads its own state directory', isolated.env.AGENCY_STATE_DIR === isolated.dir);
  check('the office reads its own credential store',
    isolated.env.AGENCY_CREDENTIALS_FILE === path.join(isolated.dir, 'credentials.json'));
  check('the office reads its own owner secret',
    isolated.env.AGENCY_OWNER_SECRET_FILE === path.join(isolated.dir, 'owner.secret'));
  check('the office shows the book it was given',
    fs.existsSync(path.join(isolated.dir, 'board.json')));
  check('the office does not inherit the live credential store',
    !fs.existsSync(path.join(isolated.dir, 'credentials.json')));
  check('the live credential store is untouched',
    fs.existsSync(path.join(STANDIN, 'credentials.json')));

  // ------------------------------------------------------------------- AC5
  console.log('\nAC5  the office\'s real state survived this run');

  check('the office\'s live state directory is still there', fs.existsSync(liveDir), liveDir);
  check('the office\'s live state still holds its board',
    fs.existsSync(path.join(liveDir, 'agency.json')));
} finally {
  fs.rmSync(STANDIN, { recursive: true, force: true });
  if (ambientStateDir === undefined) delete process.env.AGENCY_STATE_DIR;
  else process.env.AGENCY_STATE_DIR = ambientStateDir;
  if (ambientCredentials === undefined) delete process.env.AGENCY_CREDENTIALS_FILE;
  else process.env.AGENCY_CREDENTIALS_FILE = ambientCredentials;
  if (ambientOwnerSecret === undefined) delete process.env.AGENCY_OWNER_SECRET_FILE;
  else process.env.AGENCY_OWNER_SECRET_FILE = ambientOwnerSecret;
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
