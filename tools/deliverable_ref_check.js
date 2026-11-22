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
 *
 * Run against an isolated state directory AND an isolated office root: the
 * harness never touches live office data and writes nothing into the
 * checkout.
 *   node tools/deliverable_ref_check.js
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

// The office root is resolved once, when office-paths.js loads, so the
// harness points it at a scratch tree before any office module loads. Every
// deliverable ref is resolved against that tree, and the tree is removed again
// when the run ends.
const SCRATCH_ROOT = path.join(os.tmpdir(), `deliverable-ref-office-${process.pid}`);
fs.mkdirSync(path.join(SCRATCH_ROOT, 'docs'), { recursive: true });
process.env.AGENCY_ROOT = SCRATCH_ROOT;

// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/deliverable-ref-test');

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

const CALLER = 'software_engineer';

console.log('--- deliverable.ref handling for code tasks ---');

// 1. updateTask: code deliverable without a commit SHA is refused.
{
  const t = agency.createTask({ title: 'Code ref missing', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
  const noRef = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'It works' } }, CALLER);
  check('a code deliverable without a commit SHA is refused',
    noRef.ok === false && noRef.reason === 'missing_deliverable_ref', JSON.stringify(noRef));
}

// 2. updateTask: code deliverable with summary + ref is accepted.
{
  const t = agency.createTask({ title: 'Code ref present', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
  const withRef = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'It works', ref: 'abc1234' } }, CALLER);
  check('a code deliverable with a ref is accepted', withRef.ok === true, JSON.stringify(withRef));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('the deliverable ref is stored on the task',
    !!stored && stored.deliverable && stored.deliverable.ref === 'abc1234', JSON.stringify(stored && stored.deliverable));
}

// 3. advanceTask completion without a summary is refused.
{
  const t = agency.createTask({ title: 'Advance no summary', phase: 'Operations', role: roleFor('Operations', 'it_support_service_desk'), estimateHours: 4 });
  const blocked = agency.advanceTask(t.id);
  check('completion without a deliverable summary is refused',
    blocked.ok === false && blocked.reason === 'missing_deliverable', JSON.stringify(blocked));
  check('the task is not marked done',
    agency.load().tasks.find((x) => x.id === t.id).status !== 'done');
}

// 4. advanceTask completion succeeds once a ref has been added.
{
  const t = agency.createTask({ title: 'Advance with ref', phase: 'Operations', role: roleFor('Operations', 'it_support_service_desk'), estimateHours: 4 });
  agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: 'def5678' } }, CALLER);
  const done = agency.advanceTask(t.id);
  check('completion succeeds after adding a ref', done.ok === true && done.done === true, JSON.stringify(done && done.ok));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('the task is marked done', !!stored && stored.status === 'done');

  // Also verify the advanceTask path blocks a code deliverable that has only a
  // summary when it is in place before completion.
  const t2 = agency.createTask({ title: 'Advance code no ref', phase: 'Operations', role: roleFor('Operations', 'it_support_service_desk'), estimateHours: 4 });
  agency.updateTask(t2.id, { deliverable: { kind: 'code', summary: 'Shipped' } }, CALLER);
  // updateTask itself refuses a refless code deliverable, so the stored
  // deliverable (if any) cannot be a refless code one. Confirm updateTask's
  // refusal is the gate, leaving no partial state behind.
  const stored2 = agency.load().tasks.find((x) => x.id === t2.id);
  check('a refless code deliverable never lands on the task',
    !stored2.deliverable || stored2.deliverable.kind !== 'code' || !!stored2.deliverable.ref,
    JSON.stringify(stored2 && stored2.deliverable));
}

console.log('--- deliverable.ref must resolve to a file in the office root ---');

const DOC_ROLE = roleFor('Planning', 'product_owner_product_manager');

// 5. A doc deliverable whose ref names a file that does not exist is refused,
//    and the same ref is accepted once the file appears.
{
  const t = agency.createTask({ title: 'Doc ref resolves', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const missing = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'The artifact', ref: 'docs/artifact.md' } }, CALLER);
  check('a doc deliverable whose ref names a missing file is refused',
    missing.ok === false && missing.reason === 'unresolved_deliverable_ref', JSON.stringify(missing));
  const stored = agency.load().tasks.find((x) => x.id === t.id);
  check('a refused deliverable is not stored on the task',
    !stored || !stored.deliverable, JSON.stringify(stored && stored.deliverable));
  // The office's "the file appears later" case: the same ref, the file now
  // written into the office root.
  fs.writeFileSync(path.join(SCRATCH_ROOT, 'docs', 'artifact.md'), '# the artifact\n');
  const appears = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'The artifact', ref: 'docs/artifact.md' } }, CALLER);
  check('the same ref is accepted once the file appears in the office root',
    appears.ok === true, JSON.stringify(appears));
}

// 6. A ref that resolves outside the office root is refused.
{
  const t = agency.createTask({ title: 'Doc ref outside the root', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const outside = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Elsewhere', ref: '../outside.md' } }, CALLER);
  check('a ref outside the office root is refused',
    outside.ok === false && outside.reason === 'unresolved_deliverable_ref', JSON.stringify(outside));
}

// 7. An absolute ref is refused, even when the file it names exists.
{
  const t = agency.createTask({ title: 'Doc ref absolute', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const absolute = agency.updateTask(t.id, {
    deliverable: { kind: 'doc', summary: 'Absolute', ref: path.join(SCRATCH_ROOT, 'docs', 'artifact.md') },
  }, CALLER);
  check('an absolute ref is refused',
    absolute.ok === false && absolute.reason === 'unresolved_deliverable_ref', JSON.stringify(absolute));
}

// 8. A ref naming a directory is refused.
{
  const t = agency.createTask({ title: 'Doc ref is a directory', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const dir = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'A directory', ref: 'docs' } }, CALLER);
  check('a ref naming a directory is refused',
    dir.ok === false && dir.reason === 'unresolved_deliverable_ref', JSON.stringify(dir));
}

// 9. A doc deliverable with no ref is still accepted: nothing is claimed, so
//    nothing is checked.
{
  const t = agency.createTask({ title: 'Doc without a ref', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const noRef = agency.updateTask(t.id, { deliverable: { kind: 'doc', summary: 'Described in words' } }, CALLER);
  check('a doc deliverable with no ref is still accepted', noRef.ok === true, JSON.stringify(noRef));
}

// 10. A code deliverable with a commit SHA is still accepted: a commit is not
//     a path in the tree.
{
  const t = agency.createTask({ title: 'Code ref is a commit', phase: 'Planning', role: DOC_ROLE, estimateHours: 4 });
  const sha = agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'Shipped', ref: 'abc1234' } }, CALLER);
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

// The scratch office root belongs to this run alone: nothing is left behind.
fs.rmSync(SCRATCH_ROOT, { recursive: true, force: true });

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
