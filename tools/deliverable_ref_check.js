'use strict';
/**
 * Focused check for the deliverable.ref requirement on code tasks.
 *
 * Verifies:
 *   - updateTask with kind 'code' and no ref is refused (missing_deliverable_ref)
 *   - updateTask with kind 'code', summary and ref is accepted
 *   - advanceTask completion without a deliverable summary is refused (missing_deliverable)
 *   - advanceTask completion succeeds once a ref has been added (code task)
 *   - a doc deliverable whose ref names a file that does not exist is refused
 *     (unresolved_deliverable_ref), and the same ref is accepted once the
 *     file exists
 *   - a ref outside the office root, an absolute ref and a ref naming a
 *     directory are refused
 *   - a doc deliverable with no ref, and a code deliverable with a SHA ref,
 *     are accepted
 *   - a deliverable planted straight into the state is refused at acceptance
 *   - a qualified ref "<repository>:<path>" resolves against the office's
 *     repository registry: an existing file in a registered repository is
 *     accepted, and an unknown repository, an unavailable repository, a path
 *     escaping the repository, an absolute path and a missing file are all
 *     refused with the same reason
 *   - a qualified commit "<repository>:<sha>" is checked against the
 *     repository it names: a commit that repository holds is accepted, and a
 *     commit it does not hold, an object that is not a commit, a directory
 *     that is not a git repository and a host that cannot run git are all
 *     refused with the same reason
 *   - the check reads the repository the ref names even when the environment
 *     points git at another one (GIT_DIR), so a commit the named repository
 *     does not hold is never accepted
 *   - an office-root ref is unaffected by the registry: it resolves in the
 *     office root whether or not the registry can be read, and a path that
 *     merely contains a colon is still an office-root path
 *
 * Run against an isolated state directory AND an isolated office root: the
 * harness never touches live office data and writes nothing into the
 * checkout.
 *   node tools/deliverable_ref_check.js
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

// The office root is resolved once, when office-paths.js loads, so the
// harness points it at a scratch tree before any office module loads. Every
// deliverable ref is resolved against that tree, and the tree is removed again
// when the run ends.
const SCRATCH_ROOT = path.join(os.tmpdir(), `deliverable-ref-office-${process.pid}`);
fs.mkdirSync(path.join(SCRATCH_ROOT, 'docs'), { recursive: true });
process.env.AGENCY_ROOT = SCRATCH_ROOT;

// The repository registry is read from the office's own tree, so the harness
// points it at a scratch registry too. The scratch registry names a scratch
// repository, a repository whose directory does not exist, and an entry that
// is not an absolute path — the three ways a registry entry can be unusable.
const SCRATCH_REPO = path.join(os.tmpdir(), `deliverable-ref-repo-${process.pid}`);
fs.mkdirSync(path.join(SCRATCH_REPO, 'docs'), { recursive: true });
fs.writeFileSync(path.join(SCRATCH_REPO, 'docs', 'artifact.md'), '# artifact\n');

// A scratch git repository. A qualified commit is checked against the
// repository it names, so the check needs a repository that really holds a
// commit — and a blob, to show that holding the object is not enough — and a
// second directory that is not a git repository at all.
const GIT_REPO = path.join(os.tmpdir(), `deliverable-ref-git-${process.pid}`);
fs.mkdirSync(GIT_REPO, { recursive: true });
const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Deliverable Ref Check',
  GIT_AUTHOR_EMAIL: 'check@localhost',
  GIT_COMMITTER_NAME: 'Deliverable Ref Check',
  GIT_COMMITTER_EMAIL: 'check@localhost',
};
function gitIn(repo, args, input) {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', env: GIT_ENV, input }).trim();
}
gitIn(GIT_REPO, ['init', '-q']);
gitIn(GIT_REPO, ['commit', '-q', '--allow-empty', '-m', 'the commit']);
const GIT_COMMIT = gitIn(GIT_REPO, ['rev-parse', 'HEAD']);
const GIT_BLOB = gitIn(GIT_REPO, ['hash-object', '-w', '--stdin'], 'an object, not a commit\n');

// A second scratch git repository, with a commit of its own. It is what the
// environment may point git at instead of the repository a ref names.
const GIT_REPO2 = path.join(os.tmpdir(), `deliverable-ref-git2-${process.pid}`);
fs.mkdirSync(GIT_REPO2, { recursive: true });
gitIn(GIT_REPO2, ['init', '-q']);
gitIn(GIT_REPO2, ['commit', '-q', '--allow-empty', '-m', 'the other commit']);
const GIT_COMMIT2 = gitIn(GIT_REPO2, ['rev-parse', 'HEAD']);

const SCRATCH_REGISTRY = path.join(os.tmpdir(), `deliverable-ref-registry-${process.pid}.json`);
fs.writeFileSync(SCRATCH_REGISTRY, JSON.stringify({
  scratch: SCRATCH_REPO,
  gitrepo: GIT_REPO,
  gitrepo2: GIT_REPO2,
  gone: path.join(os.tmpdir(), `deliverable-ref-absent-${process.pid}`),
  relative: 'not/an/absolute/path',
}));

// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState, useRepositoriesFile } = require('./test-state');
const STATE = prepareState('/tmp/deliverable-ref-test');
// The registry is wired the same way, through the harness guard: the live
// registry names real trees on this host, and this run's assertions must not
// depend on what it contains.
useRepositoriesFile(SCRATCH_REGISTRY);

const agency = require(path.join(__dirname, '..', 'agency.js'));

/**
 * The role this site's roster staffs for the given phase.
 *
 * These suites are the office's own and run against whichever site is
 * checked out, so the role comes from the roster rather than being hardcoded:
 * a company that does not staff the service desk still needs a role that can
 * work the phase.
 */
function roleFor(phase, preferred) {
  if (preferred && agency.ROSTER.some((a) => a.matrixRole === preferred)) return preferred;
  const pick = agency.ROSTER.find((a) => !a.manager && a.phases.includes(phase));
  return pick ? pick.matrixRole : 'business_enablement';
}


let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

// The write path consults its caller: a role may write only the work that is
// its own, so every case below is written by the role that carries it — the
// software engineer for the code work, the Product Owner for the planning
// work and the service desk for the operations work.
const CODE_CALLER = 'software_engineer';
const DOC_ROLE = roleFor('Planning', 'product_owner_product_manager');
const OPS_CALLER = roleFor('Operations', 'it_support_service_desk');

console.log('--- deliverable.ref handling for code tasks ---');

// 1. updateTask: code deliverable without a commit SHA is refused.
{
  const t = agency.createTask({ title: 'Code ref missing', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
  const noRef = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'It works' } }, CODE_CALLER);
  check('a code deliverable without a commit SHA is refused',
    noRef.ok === false && noRef.reason === 'missing_deliverable_ref', JSON.stringify(noRef));
}

// 2. updateTask: code deliverable with summary + ref is accepted.
{
  const t = agency.createTask({ title: 'Code ref present', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
  const withRef = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'It works', ref: 'abc1234' } }, CODE_CALLER);
  check('a code deliverable with a ref is accepted', withRef.ok === true, JSON.stringify(withRef));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('the deliverable ref is stored on the task',
    !!stored && stored.deliverable && stored.deliverable.ref === 'abc1234', JSON.stringify(stored && stored.deliverable));
}

// 3. advanceTask completion without a summary is refused.
{
  const t = agency.createTask({ title: 'Advance no summary', phase: 'Operations', role: roleFor('Operations', 'it_support_service_desk'), estimateHours: 4 });
  const blocked = agency.advanceTask(t.id, OPS_CALLER);
  check('completion without a deliverable summary is refused',
    blocked.ok === false && blocked.reason === 'missing_deliverable', JSON.stringify(blocked));
  check('the task is not marked done',
    agency.load().tasks.find((x) => x.id === t.id).status !== 'done');
}

// 4. advanceTask completion succeeds once a ref has been added.
{
  const t = agency.createTask({ title: 'Advance with ref', phase: 'Operations', role: roleFor('Operations', 'it_support_service_desk'), estimateHours: 4 });
  agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: 'def5678' } }, OPS_CALLER);
  const done = agency.advanceTask(t.id, OPS_CALLER);
  check('completion succeeds after adding a ref', done.ok === true && done.done === true, JSON.stringify(done && done.ok));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('the task is marked done', !!stored && stored.status === 'done');

  // Also verify the advanceTask path blocks a code deliverable that has only a
  // summary when it is in place before completion.
  const t2 = agency.createTask({ title: 'Advance code no ref', phase: 'Operations', role: roleFor('Operations', 'it_support_service_desk'), estimateHours: 4 });
  agency.updateTask(t2.id, { deliverable: { kind: 'code', summary: 'Shipped' } }, OPS_CALLER);
  // updateTask itself refuses a refless code deliverable, so the stored
  // deliverable (if any) cannot be a refless code one. Confirm updateTask's
  // refusal is the gate, leaving no partial state behind.
  const stored2 = agency.load().tasks.find((x) => x.id === t2.id);
  check('a refless code deliverable never lands on the task',
    !stored2.deliverable || stored2.deliverable.kind !== 'code' || !!stored2.deliverable.ref,
    JSON.stringify(stored2 && stored2.deliverable));
}

console.log('--- deliverable.ref must resolve to a file in the office root ---');

// 5. A doc deliverable whose ref names a file that does not exist is refused,
//    and the same ref is accepted once the file appears.
{
  const t = agency.createTask({ title: 'Doc ref resolves', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const missing = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'The artifact', ref: 'docs/artifact.md' } }, DOC_ROLE);
  check('a doc deliverable whose ref names a missing file is refused',
    missing.ok === false && missing.reason === 'unresolved_deliverable_ref', JSON.stringify(missing));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('a refused deliverable is not stored on the task',
    !stored || !stored.deliverable, JSON.stringify(stored && stored.deliverable));
  // The office's "the file appears later" case: the same ref, the file now
  // written into the office root.
  fs.writeFileSync(path.join(SCRATCH_ROOT, 'docs', 'artifact.md'), '# the artifact\n');
  const appears = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'The artifact', ref: 'docs/artifact.md' } }, DOC_ROLE);
  check('the same ref is accepted once the file appears in the office root',
    appears.ok === true, JSON.stringify(appears));
}

// 6. A ref that resolves outside the office root is refused.
{
  const t = agency.createTask({ title: 'Doc ref outside the root', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const outside = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Elsewhere', ref: '../outside.md' } }, DOC_ROLE);
  check('a ref outside the office root is refused',
    outside.ok === false && outside.reason === 'unresolved_deliverable_ref', JSON.stringify(outside));
}

// 7. An absolute ref is refused, even when the file it names exists.
{
  const t = agency.createTask({ title: 'Doc ref absolute', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const absolute = agency.updateTask(t.id, {
    deliverable: { kind: 'doc', summary: 'Absolute', ref: path.join(SCRATCH_ROOT, 'docs', 'artifact.md') },
  }, DOC_ROLE);
  check('an absolute ref is refused',
    absolute.ok === false && absolute.reason === 'unresolved_deliverable_ref', JSON.stringify(absolute));
}

// 8. A ref naming a directory is refused.
{
  const t = agency.createTask({ title: 'Doc ref is a directory', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const dir = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'A directory', ref: 'docs' } }, DOC_ROLE);
  check('a ref naming a directory is refused',
    dir.ok === false && dir.reason === 'unresolved_deliverable_ref', JSON.stringify(dir));
}

// 9. A doc deliverable with no ref is still accepted: nothing is claimed, so
//    nothing is checked.
{
  const t = agency.createTask({ title: 'Doc without a ref', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const noRef = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Described in words' } }, DOC_ROLE);
  check('a doc deliverable with no ref is still accepted', noRef.ok === true, JSON.stringify(noRef));
}

// 10. A code deliverable with a commit SHA is still accepted: a commit is not
//     a path in the tree.
{
  const t = agency.createTask({ title: 'Code ref is a commit', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const sha = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: 'abc1234' } }, DOC_ROLE);
  check('a code deliverable with a SHA ref is still accepted', sha.ok === true, JSON.stringify(sha));
}

// 11. A deliverable planted straight into the state is refused at acceptance:
//     the write path is not the only way a deliverable arrives.
{
  const t = agency.createTask({ title: 'Planted deliverable', phase: 'Analysis', role: roleFor('Analysis', 'product_owner_product_manager'), estimateHours: 4 });
  agency.setTaskStatus(t.id, 'in_progress', 'working', 'client');
  agency.setTaskStatus(t.id, 'review', 'ready', 'client');
  const state = agency.load();
  const planted = state.tasks.find((x) => x.id === t.id);
  planted.deliverable = {
    kind: 'doc',
    summary: 'A claim nobody can open',
    ref: 'docs/phantom.md',
    url: null,
    at: Date.now(),
  };
  agency.save();
  const verdict = agency.setTaskStatus(t.id, 'done', 'accepted', 'client');
  check('a deliverable planted straight into the state is refused at acceptance',
    verdict.ok === false && verdict.reason === 'unresolved_deliverable_ref', JSON.stringify(verdict));
  check('the planted task is not accepted',
    agency.load().tasks.find((x) => x.id === t.id).status !== 'done');
}

console.log('--- a qualified ref names the repository it lives in ---');

// 12. A qualified ref to an existing file in a registered repository is
//     accepted.
{
  const t = agency.createTask({ title: 'Qualified ref resolves', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const ok = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'The artifact', ref: 'scratch:docs/artifact.md' } }, DOC_ROLE);
  check('a qualified ref naming a file in a registered repository is accepted',
    ok.ok === true, JSON.stringify(ok));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('the qualified ref is stored verbatim',
    !!stored && stored.deliverable && stored.deliverable.ref === 'scratch:docs/artifact.md',
    JSON.stringify(stored && stored.deliverable));
}

// 13. A qualified ref naming an unknown repository is refused.
{
  const t = agency.createTask({ title: 'Unknown repository', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const unknown = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Elsewhere', ref: 'nowhere:docs/artifact.md' } }, DOC_ROLE);
  check('a qualified ref naming an unknown repository is refused',
    unknown.ok === false && unknown.reason === 'unresolved_deliverable_ref', JSON.stringify(unknown));
  check('the refusal names the unknown repository',
    !!(unknown.errors && unknown.errors[0] && unknown.errors[0].includes('nowhere')),
    JSON.stringify(unknown.errors));
}

// 14. A qualified ref naming a registered repository whose directory is gone
//     is refused: the registry entry is known but not usable.
{
  const t = agency.createTask({ title: 'Unavailable repository', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const gone = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Gone', ref: 'gone:docs/artifact.md' } }, DOC_ROLE);
  check('a qualified ref naming an unavailable repository is refused',
    gone.ok === false && gone.reason === 'unresolved_deliverable_ref', JSON.stringify(gone));
  const t2 = agency.createTask({ title: 'Relative registry entry', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const relative = agency.updateTask(t2.id, { deliverable: { kind: 'doc', summary: 'Relative', ref: 'relative:docs/artifact.md' } }, DOC_ROLE);
  check('a qualified ref naming a registry entry that is not an absolute path is refused',
    relative.ok === false && relative.reason === 'unresolved_deliverable_ref', JSON.stringify(relative));
}

// 15. A qualified ref cannot escape the repository it names.
{
  const t = agency.createTask({ title: 'Qualified ref escapes', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const escape = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Outside', ref: 'scratch:../../etc/hosts' } }, DOC_ROLE);
  check('a qualified ref escaping the repository is refused',
    escape.ok === false && escape.reason === 'unresolved_deliverable_ref', JSON.stringify(escape));
}

// 16. The path part of a qualified ref is relative, like every other ref.
{
  const t = agency.createTask({ title: 'Qualified ref is absolute', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const absolute = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Absolute', ref: `scratch:${SCRATCH_REPO}/docs/artifact.md` } }, DOC_ROLE);
  check('a qualified ref with an absolute path is refused',
    absolute.ok === false && absolute.reason === 'unresolved_deliverable_ref', JSON.stringify(absolute));
}

// 17. A qualified ref naming a file the repository does not hold is refused.
{
  const t = agency.createTask({ title: 'Qualified ref missing file', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const missing = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Phantom', ref: 'scratch:docs/phantom.md' } }, DOC_ROLE);
  check('a qualified ref naming a missing file is refused',
    missing.ok === false && missing.reason === 'unresolved_deliverable_ref', JSON.stringify(missing));
  const t2 = agency.createTask({ title: 'Qualified ref with no path', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const empty = agency.updateTask(t2.id, { deliverable: { kind: 'doc', summary: 'Empty', ref: 'scratch:' } }, DOC_ROLE);
  check('a qualified ref with no path is refused',
    empty.ok === false && empty.reason === 'unresolved_deliverable_ref', JSON.stringify(empty));
}

// 18. A code deliverable delivered into another repository records its commit:
    //     "<repository>:<sha>". The commit is checked against the repository the
//     ref names, so the ref is a claim somebody can open.
{
  const t = agency.createTask({ title: 'Qualified commit', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const commit = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: `gitrepo:${GIT_COMMIT}` } }, DOC_ROLE);
  check('a qualified commit held by the named repository is accepted',
    commit.ok === true, JSON.stringify(commit));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('the qualified commit is stored verbatim',
    !!stored && stored.deliverable && stored.deliverable.ref === `gitrepo:${GIT_COMMIT}`,
    JSON.stringify(stored && stored.deliverable));
  const t2 = agency.createTask({ title: 'Qualified commit, unknown repository', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const unknown = agency.updateTask(t2.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: `nowhere:${GIT_COMMIT}` } }, DOC_ROLE);
  check('a qualified commit naming an unknown repository is refused',
    unknown.ok === false && unknown.reason === 'unresolved_deliverable_ref', JSON.stringify(unknown));
  const t3 = agency.createTask({ title: 'Qualified commit, unavailable repository', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const gone = agency.updateTask(t3.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: `gone:${GIT_COMMIT}` } }, DOC_ROLE);
  check('a qualified commit naming an unavailable repository is refused',
    gone.ok === false && gone.reason === 'unresolved_deliverable_ref', JSON.stringify(gone));

  const t4 = agency.createTask({ title: 'Qualified commit, no such commit', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const phantom = agency.updateTask(t4.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: `gitrepo:${'0'.repeat(40)}` } }, DOC_ROLE);
  check('a qualified commit the repository does not hold is refused',
    phantom.ok === false && phantom.reason === 'unresolved_deliverable_ref', JSON.stringify(phantom));
  check('the refusal says the repository holds no such commit',
    !!(phantom.errors && phantom.errors[0] && phantom.errors[0].includes('holds no such commit')),
    JSON.stringify(phantom.errors));

  const t5 = agency.createTask({ title: 'Qualified commit, an object that is not a commit', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const blob = agency.updateTask(t5.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: `gitrepo:${GIT_BLOB}` } }, DOC_ROLE);
  check('a qualified ref naming an object that is not a commit is refused',
    blob.ok === false && blob.reason === 'unresolved_deliverable_ref', JSON.stringify(blob));

  const t6 = agency.createTask({ title: 'Qualified commit, not a git repository', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const notGit = agency.updateTask(t6.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: 'scratch:9f2c41a' } }, DOC_ROLE);
  check('a qualified commit in a directory that is not a git repository is refused',
    notGit.ok === false && notGit.reason === 'unresolved_deliverable_ref', JSON.stringify(notGit));
  check('the refusal names the repository that cannot hold the commit',
    !!(notGit.errors && notGit.errors[0] && notGit.errors[0].includes('scratch')),
    JSON.stringify(notGit.errors));
}

// 18b. A commit that cannot be checked at all is refused, not accepted on
//      trust: a host that cannot run git cannot say the commit is there.
{
  const savedPath = process.env.PATH;
  process.env.PATH = path.join(os.tmpdir(), `deliverable-ref-no-git-${process.pid}`);
  try {
    const t = agency.createTask({ title: 'Qualified commit, no git', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
    const noGit = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: `gitrepo:${GIT_COMMIT}` } }, DOC_ROLE);
    check('a qualified commit is refused when git cannot answer',
      noGit.ok === false && noGit.reason === 'unresolved_deliverable_ref', JSON.stringify(noGit));
    check('the refusal says the commit could not be checked',
      !!(noGit.errors && noGit.errors[0] && noGit.errors[0].includes('could not be checked')),
      JSON.stringify(noGit.errors));
  } finally {
    process.env.PATH = savedPath;
  }
}

// 18c. The check reads the repository the ref names, not the repository the
//      environment points git at. Git takes the repository, the work tree and
//      the objects from GIT_DIR, GIT_WORK_TREE and the rest when the
//      environment names them, so a check that inherited them would verify
//      the wrong tree — and accept a commit the named repository does not
//      hold.
{
  const saved = { GIT_DIR: process.env.GIT_DIR, GIT_WORK_TREE: process.env.GIT_WORK_TREE };
  try {
    process.env.GIT_DIR = path.join(GIT_REPO2, '.git');
    const t = agency.createTask({ title: 'Qualified commit, GIT_DIR elsewhere', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
    const foreign = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: `gitrepo:${GIT_COMMIT2}` } }, DOC_ROLE);
    check('a commit only the repository the environment points at is refused',
      foreign.ok === false && foreign.reason === 'unresolved_deliverable_ref', JSON.stringify(foreign));
    const t2 = agency.createTask({ title: 'Qualified commit, GIT_DIR elsewhere, own commit', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
    const own = agency.updateTask(t2.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: `gitrepo:${GIT_COMMIT}` } }, DOC_ROLE);
    check('a commit the named repository holds is still accepted when GIT_DIR points elsewhere',
      own.ok === true, JSON.stringify(own));
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

// 19. An office-root ref is unaffected by the registry, and a path that
//     merely contains a colon is still an office-root path.
{
  fs.writeFileSync(path.join(SCRATCH_ROOT, 'docs', 'odd:name.md'), '# odd\n');
  const t = agency.createTask({ title: 'Office root ref with a colon', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const odd = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Odd name', ref: 'docs/odd:name.md' } }, DOC_ROLE);
  check('a path containing a colon is still an office-root path',
    odd.ok === true, JSON.stringify(odd));
}

// 20. A registry that cannot be read refuses every qualified ref, and leaves
//     office-root refs alone.
{
  const saved = fs.readFileSync(SCRATCH_REGISTRY, 'utf8');
  fs.writeFileSync(SCRATCH_REGISTRY, '{ not json');
  const t = agency.createTask({ title: 'Registry unreadable', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const broken = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Broken registry', ref: 'scratch:docs/artifact.md' } }, DOC_ROLE);
  check('a qualified ref is refused when the registry cannot be read',
    broken.ok === false && broken.reason === 'unresolved_deliverable_ref', JSON.stringify(broken));
  const t2 = agency.createTask({ title: 'Office root ref, broken registry', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  fs.writeFileSync(path.join(SCRATCH_ROOT, 'docs', 'plain.md'), '# plain\n');
  const plain = agency.updateTask(t2.id, { deliverable: { kind: 'doc', summary: 'Plain', ref: 'docs/plain.md' } }, DOC_ROLE);
  check('an office-root ref still resolves when the registry cannot be read',
    plain.ok === true, JSON.stringify(plain));
  fs.writeFileSync(SCRATCH_REGISTRY, saved);
  const t3 = agency.createTask({ title: 'Registry restored', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const restored = agency.updateTask(t3.id, { deliverable: { kind: 'doc', summary: 'Restored', ref: 'scratch:docs/artifact.md' } }, DOC_ROLE);
  check('a qualified ref resolves again once the registry is readable',
    restored.ok === true, JSON.stringify(restored));
}

console.log('--- the office\'s own write path accepts a qualified commit ---');

// 21. A deliverable is written through the API the office is served on, not
//     only through the module the check calls directly. The office is started
//     here on a scratch port, with the scratch state and the scratch registry
//     this run already prepared, and the write goes over HTTP.
(async () => {
  const office = require(path.join(__dirname, '..', 'server.js'));
  // The office is served here, on a port this run picks, so that the write
  // goes over the API the office is served on. A second office *process* would
  // hold its own copy of the board; this is the same process, the same state.
  office.initCredentialStore();
  await new Promise((resolve) => office.server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${office.server.address().port}`;
  const secret = fs.readFileSync(path.join(STATE, 'owner.secret'), 'utf8').trim();

  async function call(method, route, body) {
    const res = await fetch(`${base}${route}`, {
      method,
      headers: {
        'X-Agency-Token': `owner.${secret}`,
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let json = null;
    try { json = await res.json(); } catch (_) { json = null; }
    return { status: res.status, json };
  }

  const t = agency.createTask({ title: 'HTTP qualified commit', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const accepted = await call('PATCH', `/api/agency/task/${t.id}`, {
    deliverable: { kind: 'code', summary: 'Shipped', ref: `gitrepo:${GIT_COMMIT}` },
  });
  check('the office\'s own write path accepts a qualified commit',
    accepted.status === 200 && accepted.json && accepted.json.ok === true,
    JSON.stringify(accepted.json));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('the qualified commit is stored through the write path',
    !!stored && stored.deliverable && stored.deliverable.ref === `gitrepo:${GIT_COMMIT}`,
    JSON.stringify(stored && stored.deliverable));

  const t2 = agency.createTask({ title: 'HTTP unknown repository', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const refused = await call('PATCH', `/api/agency/task/${t2.id}`, {
    deliverable: { kind: 'code', summary: 'Shipped', ref: `nowhere:${GIT_COMMIT}` },
  });
  check('the office\'s own write path refuses a commit in an unknown repository',
    refused.status === 409 && refused.json && refused.json.reason === 'unresolved_deliverable_ref',
    JSON.stringify(refused.json));

  const t3 = agency.createTask({ title: 'HTTP commit nobody holds', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const phantom = await call('PATCH', `/api/agency/task/${t3.id}`, {
    deliverable: { kind: 'code', summary: 'Shipped', ref: `gitrepo:${'0'.repeat(40)}` },
  });
  check('the office\'s own write path refuses a commit the repository does not hold',
    phantom.status === 409 && phantom.json && phantom.json.reason === 'unresolved_deliverable_ref',
    JSON.stringify(phantom.json));

  await new Promise((resolve) => office.server.close(resolve));

  // The scratch office root belongs to this run alone: nothing is left behind.
  fs.rmSync(SCRATCH_ROOT, { recursive: true, force: true });
  fs.rmSync(SCRATCH_REPO, { recursive: true, force: true });
  fs.rmSync(GIT_REPO, { recursive: true, force: true });
  fs.rmSync(GIT_REPO2, { recursive: true, force: true });
  fs.rmSync(SCRATCH_REGISTRY, { force: true });

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
