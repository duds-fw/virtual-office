'use strict';
/**
 * service_drift_check.js — the office must know whether it serves the code in its tree.
 *
 * The office changed its own code and kept serving the old code: the
 * deliverable-ref guard committed on 2026-11-22 was not live until the
 * service was restarted on 2026-11-27, and in between a task closed on a
 * deliverable file that had never existed (2026-11-24). Nothing reported it.
 *
 * The invariant these checks prove:
 *   1. the office records the commit it booted with, and can be asked for it;
 *   2. a file the process loads (the office root's modules) is serving code,
 *      and a file it reads per request or never loads is not;
 *   3. a moved serving file is STALE — the office is running older code than
 *      its tree — while a moved document is merely 'moved';
 *   4. the running office is not stale right now.
 *
 * No network, no service restart: the git facts come from this repository and
 * the office's own boot record. A check that cannot run is a FAIL, never a
 * skip — an office that cannot tell what it is serving is a broken office.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const drift = require('../service-drift');

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

function gitExists(sha) {
  try {
    execFileSync('git', ['-C', drift.OFFICE_ROOT, 'cat-file', '-e', `${sha}^{commit}`], { stdio: 'ignore', timeout: 15000 });
    return true;
  } catch (e) {
    return false;
  }
}

async function main() {
  // 1. The boot record round-trips.
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'office-drift-')), 'service.json');
  const rec = drift.record(tmp);
  check('the boot record carries a commit', /^[0-9a-f]{7,40}$/.test(String(rec.sha || '')), JSON.stringify(rec));
  check('the boot record carries the time and the process', !!rec.at && !!rec.pid, JSON.stringify(rec));
  const read = drift.readRecord(tmp);
  check('the boot record can be read back', !!read && read.sha === rec.sha, JSON.stringify(read));
  check('the recorded commit is a real commit of this repository', gitExists(rec.sha), String(rec.sha));

  // 2. What counts as serving code.
  check('a module of the office root is serving code', drift.isServingFile('server.js') && drift.isServingFile('agency.js'));
  check('a document is not serving code', !drift.isServingFile('docs/agency-decisions.md'));
  check('a check in tools/ is not serving code', !drift.isServingFile('tools/agency_rules_test.js'));
  check('a browser asset is not serving code', !drift.isServingFile('public/app.js'));
  check('a policy read per request is not serving code', !drift.isServingFile('config/model-policy.json'));
  check('server state is not serving code', !drift.isServingFile('state/agency.json'));
  const split = drift.classify(['server.js', 'docs/x.md', 'public/app.js', 'agency.js']);
  check('changed files are split into serving and other',
    split.serving.length === 2 && split.other.length === 2, JSON.stringify(split));

  // 3. The verdicts.
  const clean = drift.verdict({ serving: 'aaa1111', head: 'aaa1111', changed: [], working: [] });
  check('an unmoved tree is clean', clean.state === 'clean', JSON.stringify(clean));
  const moved = drift.verdict({ serving: 'aaa1111', head: 'bbb2222', changed: ['docs/x.md'], working: [] });
  check('a moved document is not drift', moved.state === 'moved', JSON.stringify(moved));
  const stale = drift.verdict({ serving: 'aaa1111', head: 'bbb2222', changed: ['server.js'], working: [] });
  check('a moved module is stale', stale.state === 'stale', JSON.stringify(stale));
  check('the stale verdict names the file', stale.servingChanged.join(',') === 'server.js', JSON.stringify(stale));
  const uncommitted = drift.verdict({ serving: 'aaa1111', head: 'aaa1111', changed: [], working: ['agency.js'] });
  check('an uncommitted module is drift the office is serving', uncommitted.state === 'stale', JSON.stringify(uncommitted));
  const unknown = drift.verdict({ serving: null, head: 'aaa1111', changed: [], working: [] });
  check('no boot record is an unknown verdict, not a clean one', unknown.state === 'unknown', JSON.stringify(unknown));

  // 4. The running office.
  const live = drift.readRecord();
  check('the office has recorded the commit it booted with', !!live && !!live.sha, JSON.stringify(live));
  check('the recorded commit is a real commit', !!(live && gitExists(live.sha)), live && live.sha);
  const st = drift.status();
  check('the running office knows what it is serving', st.state === 'clean' || st.state === 'moved', drift.verdictLine(st));
  check('the running office is not serving older code than its tree', st.state !== 'stale', drift.verdictLine(st));
  const line = drift.verdictLine(st);
  check('the verdict is one line the tick can read', typeof line === 'string' && line.length > 0 && !line.includes('\n'), line);

  // 5. The drift verdict reads the office root, not the repository the
  //    environment points git at.
  const other = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'office-drift-other-')), 'repo');
  fs.mkdirSync(other, { recursive: true });
  try {
    const gitEnv = {
      ...process.env,
      GIT_AUTHOR_NAME: 'Drift Check', GIT_AUTHOR_EMAIL: 'check@localhost',
      GIT_COMMITTER_NAME: 'Drift Check', GIT_COMMITTER_EMAIL: 'check@localhost',
    };
    execFileSync('git', ['-C', other, 'init', '-q'], { stdio: 'ignore', env: gitEnv });
    execFileSync('git', ['-C', other, 'commit', '-q', '--allow-empty', '-m', 'another tree'], { stdio: 'ignore', env: gitEnv });
    const otherHead = execFileSync('git', ['-C', other, 'rev-parse', 'HEAD'], { encoding: 'utf8', env: gitEnv }).trim();
    // The office root's own commit, read before the environment is redirected.
    const officeHead = execFileSync('git', ['-C', drift.OFFICE_ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const saved = process.env.GIT_DIR;
    process.env.GIT_DIR = path.join(other, '.git');
    try {
      const redirected = drift.status();
      check('the drift verdict still names the office root commit',
        redirected.head === officeHead, JSON.stringify(redirected));
      check('the drift verdict is not the other repository commit',
        redirected.head !== otherHead, JSON.stringify(redirected));
    } finally {
      if (saved === undefined) delete process.env.GIT_DIR;
      else process.env.GIT_DIR = saved;
    }
  } finally {
    fs.rmSync(path.dirname(other), { recursive: true, force: true });
  }
}

main()
  .catch((e) => {
    console.error('harness error:', e && e.stack ? e.stack : e);
    fail += 1;
  })
  .then(() => {
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail === 0 ? 0 : 1);
  });
