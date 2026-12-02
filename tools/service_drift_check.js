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
 *   4. the running office is not stale right now;
 *   5. a file the office has never committed is uncommitted serving code: the
 *      verdict sees it, and the restart tool's interlock refuses it;
 *   6. the files the verdict calls serving code are the modules the process
 *      actually loads — in both directions, so the rule can never be blind to
 *      a live module and never cry wolf about a dead one.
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

/**
 * A throwaway git tree with the office's own drift module in it.
 *
 * The module reads the tree it answers about from AGENCY_ROOT, so a child
 * process pointed at this tree answers about this tree and not about the
 * office's. That is how the check proves what the verdict does with a file
 * the office has *never committed* without touching the office's own tree.
 */
function scratchTree(label) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `office-drift-${label}-`));
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'Drift Check', GIT_AUTHOR_EMAIL: 'check@localhost',
    GIT_COMMITTER_NAME: 'Drift Check', GIT_COMMITTER_EMAIL: 'check@localhost',
  };
  execFileSync('git', ['-C', dir, 'init', '-q'], { stdio: 'ignore', env });
  // The drift module and the two modules it needs, copied so that their
  // relative requires resolve inside this tree.
  for (const name of ['service-drift.js', 'office-paths.js', 'git-run.js']) {
    fs.copyFileSync(path.join(drift.OFFICE_ROOT, name), path.join(dir, name));
  }
  fs.writeFileSync(path.join(dir, '.gitignore'), 'state/\nignored.js\n');
  fs.writeFileSync(path.join(dir, 'server.js'), '// the process entry point\n');
  execFileSync('git', ['-C', dir, 'add', '-A'], { stdio: 'ignore', env });
  execFileSync('git', ['-C', dir, 'commit', '-q', '-m', 'the tree'], { stdio: 'ignore', env });
  // What the tree holds without a commit: a module (serving code), a document
  // (not serving code), and two files .gitignore hides.
  fs.writeFileSync(path.join(dir, 'newmodule.js'), '// written, never added\n');
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(path.join(dir, 'docs', 'note.md'), '# a note\n');
  fs.writeFileSync(path.join(dir, 'ignored.js'), '// hidden by .gitignore\n');
  fs.mkdirSync(path.join(dir, 'state'));
  fs.writeFileSync(path.join(dir, 'state', 'agency.json'), '{}\n');
  return { dir, env };
}

/** What the drift module says this tree holds uncommitted, asked in a child process. */
function probe(tree, moduleFile = 'service-drift.js') {
  const script = `const d = require(${JSON.stringify(path.join(tree.dir, moduleFile))});`
    + 'console.log(JSON.stringify(d.workingTreeChanges()));';
  const out = execFileSync(process.execPath, ['-e', script], {
    encoding: 'utf8',
    env: { ...tree.env, AGENCY_ROOT: tree.dir, AGENCY_STATE_DIR: path.join(tree.dir, 'state') },
    timeout: 30000,
  });
  return JSON.parse(out.trim().split('\n').pop());
}

/**
 * A copy of the drift module with one rule removed: the query that names the
 * files the office has never committed. The copy lives in the same tree, so
 * it answers about the same tree — and it answers wrongly, which is what
 * makes the assertion beside it a proof and not a claim.
 */
function brokenCopy(tree) {
  const src = fs.readFileSync(path.join(drift.OFFICE_ROOT, 'service-drift.js'), 'utf8');
  const marker = "const fresh = git(['ls-files', '--others', '--exclude-standard', '-z']);";
  const mutated = src.replace(marker, 'const fresh = null; /* the rule is broken on purpose */');
  if (mutated === src) return null;
  const file = path.join(tree.dir, 'service-drift-broken.js');
  fs.writeFileSync(file, mutated);
  return file;
}

/**
 * The modules the office's process loads, from the process entry point.
 *
 * The closure is read from the sources: a module that requires another module
 * is an edge. A require that is not a literal cannot be followed, and then the
 * closure is not known — which fails this check rather than skipping it: the
 * office must not keep a rule it cannot prove.
 */
function loadedModules() {
  const root = drift.OFFICE_ROOT;
  const rootModules = fs.readdirSync(root).filter((f) => f.endsWith('.js')).sort();
  const edges = {};
  const dynamic = [];
  for (const name of rootModules) {
    const src = fs.readFileSync(path.join(root, name), 'utf8');
    const targets = [];
    const call = /require\(\s*([^)]*)\)/g;
    let m;
    while ((m = call.exec(src))) {
      const arg = m[1].trim();
      if (!/^['"]/.test(arg)) { dynamic.push(`${name}: require(${arg})`); continue; }
      const target = arg.slice(1, -1);
      if (!target.startsWith('./')) continue;
      const rel = target.slice(2);
      if (rel.endsWith('.js')) targets.push(rel);
      else if (fs.existsSync(path.join(root, `${rel}.js`))) targets.push(`${rel}.js`);
      else targets.push(rel);
    }
    edges[name] = targets;
  }
  const loaded = new Set();
  const stack = ['server.js'];
  while (stack.length) {
    const cur = stack.pop();
    if (loaded.has(cur)) continue;
    loaded.add(cur);
    for (const t of edges[cur] || []) stack.push(t);
  }
  return { rootModules, loaded: [...loaded].sort(), dynamic };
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

  // 5. A file the office has never committed is uncommitted serving code.
  //    A diff cannot see it: `git diff HEAD` names the tracked files that
  //    changed, and a module that was written and wired in but never added is
  //    not among them. The verdict and the restart tool's interlock both read
  //    that list, so a file invisible there is a restart into a tree whose
  //    serving code was never committed.
  const tree = scratchTree('untracked');
  try {
    const seen = probe(tree).slice().sort();
    check('a module the office has never committed is in the answer', seen.includes('newmodule.js'), JSON.stringify(seen));
    check('a document the office has never committed is in the answer', seen.includes('docs/note.md'), JSON.stringify(seen));
    check('a file .gitignore hides is not in the answer',
      !seen.includes('ignored.js') && !seen.some((f) => f.startsWith('state/')), JSON.stringify(seen));
    check('the tree holds nothing else uncommitted', seen.length === 2, JSON.stringify(seen));

    // The same question to a copy of the module with the rule removed: it does
    // not see the file, so the assertions above are a proof and not a claim.
    const broken = brokenCopy(tree);
    check('the copy of the drift module without the untracked query was made', !!broken);
    if (broken) {
      const blind = probe(tree, 'service-drift-broken.js');
      check('that copy does not see the file, so the assertion above is not vacuous',
        !blind.includes('newmodule.js'), JSON.stringify(blind));
    }
  } finally {
    fs.rmSync(tree.dir, { recursive: true, force: true });
  }

  // 6. The files the verdict calls serving code are the modules the process
  //    loads — in both directions. A module the process loads that the rule
  //    does not see is drift the office cannot report (stale code lives on);
  //    a module the process does not load that the rule calls serving code is
  //    a needless restart, and a needless restart aborts live delegates.
  const closure = loadedModules();
  check('the modules the process loads can be read from the sources',
    closure.dynamic.length === 0, closure.dynamic.join('; '));
  const dead = closure.rootModules.filter((f) => !closure.loaded.includes(f));
  check('every module of the office root is loaded by the process', dead.length === 0, dead.join(', '));
  const blindTo = closure.loaded.filter((f) => !drift.isServingFile(f));
  check('every module the process loads is serving code to the verdict',
    blindTo.length === 0, blindTo.join(', '));

  // 7. The drift verdict reads the office root, not the repository the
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
