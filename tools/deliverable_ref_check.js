'use strict';
/**
 * Focused check for the deliverable.ref requirement on code tasks.
 *
 * Verifies:
 *   - updateTask with kind 'code' and no ref is refused (missing_deliverable_ref)
 *   - updateTask with kind 'code', summary and ref is accepted
 *   - advanceTask completion without a deliverable summary is refused (missing_deliverable)
 *   - advanceTask completion succeeds once a ref has been added (code task)
 *
 * Run against an isolated state directory (never touches live office data).
 *   AGENCY_STATE_DIR=/tmp/deliverable-ref-test node tools/deliverable_ref_check.js
 */
const path = require('path');

// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/deliverable-ref-test');

const agency = require(path.join(__dirname, '..', 'agency.js'));

/**
 * The lifecycle this check walks.
 *
 * A task walks the lifecycle of the project it belongs to, and a site may run
 * more than one at once. This check works in the engineering stages, so the
 * harness says so instead of inheriting whatever the site happens to run.
 */
{
  const board = agency.load();
  const seeded = board.projects[0];
  seeded.phases = ['Planning', 'Analysis', 'Design', 'Development', 'Review', 'Deployment', 'Operations'];
  agency.save();
}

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

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
