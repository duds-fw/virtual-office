'use strict';
/**
 * agency_transition_test.js — the regression suite for the project pipeline
 * invariants P1-P9 of docs/design-project-pipeline.md section 4.
 *
 * Every invariant gets at least one check, labelled with its invariant id:
 *
 *   P1  a project in registered/triaged has no active sprint
 *   P2  a project leaves triaged only with a falsifiable acceptance checklist
 *   P3  a task reaches done only with a deliverable naming what it produced
 *   P4  a project reaches done only when every criterion is met, every met
 *       criterion cites a metBy task, and every referenced task is done; a
 *       project that reaches done or cancelled leaves no active sprint
 *   P5  a task's projectId matches its sprint's projectId
 *   P6  metrics() is project-scoped
 *   P7  the role that produced the delivery may not accept that delivery
 *   P8  only product_owner_product_manager or client may accept a project
 *   P9  the Orchestrator owns the timeline and may not bypass the stage order
 *   D3  the review lane has one way in and two ways out, and only the acceptor
 *       leaves it (docs/agency-decisions.md D3)
 *
 * The rules under test live in project-pipeline.js; agency.js is the state
 * holder and the surface the office (and the HTTP layer) actually calls, so
 * every check goes through agency.js.
 *
 * Runs against an isolated state directory so it never touches live office
 * data (state/agency.json).
 *   AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js
 */
const fs = require('fs');
const path = require('path');

// The isolated state dir, wired through the same AGENCY_STATE_DIR mechanism
// agency.js reads at load time. The live office state lives in <repo>/state —
// never point the harness at it, whatever the environment says.
// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-transition-test');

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

/** A broken precondition is a broken suite, not a failed invariant. */
function must(cond, message) {
  if (!cond) throw new Error(`setup failed: ${message}`);
}

/**
 * The record a factory call returned. agency.js hands records back directly
 * today; tolerate a {ok, project|task|sprint} wrapper as well so the suite
 * tests the invariants, not a return shape.
 */
function rec(result) {
  if (!result) return null;
  if (result.id) return result;
  for (const key of ['project', 'task', 'sprint', 'criterion']) {
    if (result[key] && result[key].id) return result[key];
  }
  return null;
}

const ORCH = 'orchestrator_lead';
const PO = 'product_owner_product_manager';
const CLIENT = 'client';

// Falsifiable criterion texts: one claim, a checkable subject, no goal or
// qualitative language. GOAL_TEXT is the counter-example.
const CRIT_A = 'The GET /api/agency/projects endpoint returns HTTP 200 with a JSON array of projects.';
const CRIT_B = 'The POST /api/agency/project endpoint stores a project record whose status is registered.';
const GOAL_TEXT = 'Make the pipeline feel good for everyone.';
const EVIDENCE = 'Evidence: release v1.2.3 is published and the API test suite passes.';

/**
 * Drive a project to `delivering` with a usable checklist.
 * `criteria` is a list of criterion texts (or {id, text} objects).
 */
function toDelivering(name, criteria) {
  const p = rec(agency.createProject({ name }));
  must(p && p.id, 'the project must be created');
  const triaged = agency.transitionProject(p.id, 'triaged', { actingRole: ORCH });
  must(triaged.ok === true, `registered -> triaged must be allowed: ${JSON.stringify(triaged.errors)}`);
  const list = (criteria || [CRIT_A]).map((c, i) =>
    typeof c === 'string' ? { id: `c${i + 1}`, text: c } : c);
  const set = agency.setAcceptanceCriteria(p.id, list);
  must(set.ok === true, `a falsifiable checklist must be accepted: ${JSON.stringify(set.errors)}`);
  const planning = agency.transitionProject(p.id, 'planning', { actingRole: ORCH });
  must(planning.ok === true, `triaged -> planning must be allowed: ${JSON.stringify(planning.errors)}`);
  const delivering = agency.transitionProject(p.id, 'delivering', { actingRole: ORCH });
  must(delivering.ok === true, `planning -> delivering must be allowed: ${JSON.stringify(delivering.errors)}`);
  return p;
}

/** A completed task with a deliverable — work a criterion can cite. */
function doneTask(projectId, title, role, phase) {
  const t = rec(agency.createTask({
    title,
    projectId,
    phase: phase || 'Operations',
    role: role || roleFor('Operations', 'it_support_service_desk'),
    estimateHours: 4,
  }));
  must(t && t.id, `the task "${title}" must be created`);
  agency.updateTask(t.id, { deliverable: { kind: 'code', summary: `Shipped ${title}`, ref: 'abc1234' } }, CLIENT);
  // Completion outside the acceptance lane is the phase walk's job (F-02).
  const done = agency.advanceTask(t.id, ORCH);
  must(done.ok === true, `the task "${title}" must reach done: ${JSON.stringify(done.errors)}`);
  return t;
}

console.log('--- P1: a project in registered/triaged has no active sprint ---');
{
  // The invariant is enforced where it can be broken: a sprint may not be
  // opened for a project that is not yet plannable.
  const p = rec(agency.createProject({ name: 'P1 sprint guard' }));
  must(p && p.id, 'the project must be created');
  const refused = agency.createSprint({ projectId: p.id, name: 'P1 sprint' });
  check('P1 a sprint may not be opened for a registered project',
    refused.ok === false && refused.reason === 'illegal_project_transition',
    JSON.stringify(refused.errors));
  check('P1 the refused sprint was not stored',
    !agency.state().sprints.some((s) => s.projectId === p.id),
    JSON.stringify(agency.state().sprints.map((s) => s.projectId)));

  // The transition guard still refuses a project that carries an active
  // sprint. The public API can no longer build that state, so the legacy
  // shape is written directly into the state file.
  const d = agency.load();
  d.sprints.push({
    id: 'sprint_legacy_p1',
    projectId: p.id,
    name: 'Legacy sprint',
    status: 'active',
    startDate: Date.now(),
    endDate: Date.now() + 86400000,
    createdAt: Date.now(),
  });
  agency.save();
  const legacy = agency.state().sprints.find((s) => s.id === 'sprint_legacy_p1');
  check('P1 the legacy active sprint is in place',
    !!legacy && legacy.status === 'active', JSON.stringify(legacy));

  const blocked = agency.transitionProject(p.id, 'triaged', { actingRole: ORCH });
  check('P1 a registered project with an active sprint cannot advance',
    blocked.ok === false && blocked.reason === 'illegal_project_transition',
    JSON.stringify(blocked.errors));
  check('P1 the refused move leaves the project in registered',
    agency.projectDetail(p.id).project.status === 'registered',
    agency.projectDetail(p.id).project.status);

  // Closing the sprint is the way out of that state.
  const closed = agency.closeSprint('sprint_legacy_p1', { reason: 'P1 regression' });
  check('P1 the legacy sprint can be closed',
    closed.ok === true && closed.sprint.status === 'completed'
      && closed.sprint.closedReason === 'P1 regression', JSON.stringify(closed.errors));
  const advanced = agency.transitionProject(p.id, 'triaged', { actingRole: ORCH });
  check('P1 the project advances once its sprint is closed',
    advanced.ok === true && advanced.project.status === 'triaged', JSON.stringify(advanced.errors));
}

console.log('--- P1: closing a sprint ends it and is not repeatable ---');
{
  const unknown = agency.closeSprint('sprint_does_not_exist', { reason: 'no such sprint' });
  check('P1 closing an unknown sprint is refused',
    unknown.ok === false && unknown.reason === 'unknown_sprint', JSON.stringify(unknown.errors));

  // A sprint may only be opened once the project is plannable.
  const p = rec(agency.createProject({ name: 'P1 closable sprint' }));
  must(p && p.id, 'the project must be created');
  const triaged = agency.transitionProject(p.id, 'triaged', { actingRole: ORCH });
  must(triaged.ok === true, `registered -> triaged must be allowed: ${JSON.stringify(triaged.errors)}`);
  const set = agency.setAcceptanceCriteria(p.id, [{ id: 'c1', text: CRIT_A }]);
  must(set.ok === true, `a falsifiable checklist must be accepted: ${JSON.stringify(set.errors)}`);
  const planning = agency.transitionProject(p.id, 'planning', { actingRole: ORCH });
  must(planning.ok === true, `triaged -> planning must be allowed: ${JSON.stringify(planning.errors)}`);
  const sprint = rec(agency.createSprint({ projectId: p.id, name: 'Closable sprint' }));
  must(sprint && sprint.id, 'the sprint must be created');

  const closed = agency.closeSprint(sprint.id, { reason: 'work delivered' });
  check('P1 a sprint of a plannable project can be closed',
    closed.ok === true && closed.sprint.status === 'completed', JSON.stringify(closed.errors));

  const again = agency.closeSprint(sprint.id, { reason: 'work delivered' });
  check('P1 a sprint cannot be closed twice',
    again.ok === false && again.reason === 'sprint_not_active', JSON.stringify(again.errors));
}

console.log('--- P2: a project leaves triaged only with a falsifiable checklist ---');
{
  const p = rec(agency.createProject({ name: 'P2 checklist' }));
  must(p && p.id, 'the project must be created');
  const triaged = agency.transitionProject(p.id, 'triaged', { actingRole: ORCH });
  check('P2 a project may be triaged', triaged.ok === true && triaged.project.status === 'triaged',
    JSON.stringify(triaged.errors));

  const empty = agency.transitionProject(p.id, 'planning', { actingRole: ORCH });
  check('P2 a project cannot leave triaged with an empty checklist',
    empty.ok === false && empty.reason === 'no_acceptance_criteria', JSON.stringify(empty.errors));

  const goal = agency.setAcceptanceCriteria(p.id, [{ id: 'c1', text: GOAL_TEXT }]);
  check('P2 a criterion whose text is a goal is refused',
    goal.ok === false && goal.reason === 'criterion_not_falsifiable', JSON.stringify(goal.errors));
  check('P2 the refused checklist is not stored',
    agency.projectDetail(p.id).project.acceptanceCriteria.length === 0,
    JSON.stringify(agency.projectDetail(p.id).project.acceptanceCriteria));

  const good = agency.setAcceptanceCriteria(p.id, [{ id: 'c1', text: CRIT_A }]);
  check('P2 a falsifiable criterion is accepted',
    good.ok === true && agency.projectDetail(p.id).project.acceptanceCriteria.length === 1,
    JSON.stringify(good.errors));

  const planning = agency.transitionProject(p.id, 'planning', { actingRole: ORCH });
  check('P2 a project leaves triaged once the checklist is falsifiable',
    planning.ok === true && planning.project.status === 'planning', JSON.stringify(planning.errors));
}

console.log('--- P3: a task reaches done only with a deliverable naming what it produced ---');
{
  const p = rec(agency.createProject({ name: 'P3 deliverable' }));
  must(p && p.id, 'the project must be created');
  const t = rec(agency.createTask({
    title: 'P3 ship the release',
    projectId: p.id,
    phase: 'Operations',
    role: roleFor('Operations', 'it_support_service_desk'),
    estimateHours: 4,
  }));
  must(t && t.id, 'the task must be created');

  // Outside the acceptance lane a status write may not close the task: the
  // phase walk is the only completion there (F-02).
  const noLane = agency.setTaskStatus(t.id, 'done', 'shipped', CLIENT);
  check('P3 a task outside review cannot be closed with a status write',
    noLane.ok === false && noLane.reason === 'completion_requires_advance',
    JSON.stringify(noLane.errors));
  check('P3 the refused task is not done',
    agency.state().tasks.find((x) => x.id === t.id).status !== 'done',
    agency.state().tasks.find((x) => x.id === t.id).status);

  // In the lane the verdict is the acceptor's, and the deliverable is still
  // required: the gate is not the only thing standing between work and done.
  agency.setTaskStatus(t.id, 'in_progress', 'working', CLIENT);
  agency.setTaskStatus(t.id, 'review', 'ready for acceptance', CLIENT);
  const noDeliverable = agency.setTaskStatus(t.id, 'done', 'shipped', CLIENT);
  check('P3 a task cannot reach done without a deliverable',
    noDeliverable.ok === false && noDeliverable.reason === 'missing_deliverable',
    JSON.stringify(noDeliverable.errors));
  check('P3 the refused task is not done',
    agency.state().tasks.find((x) => x.id === t.id).status !== 'done',
    agency.state().tasks.find((x) => x.id === t.id).status);

  agency.updateTask(t.id, { deliverable: { kind: 'record', summary: '   ' } }, CLIENT);
  const blank = agency.setTaskStatus(t.id, 'done', 'shipped', CLIENT);
  check('P3 a deliverable without a summary is not a deliverable',
    blank.ok === false && blank.reason === 'missing_deliverable', JSON.stringify(blank.errors));

  agency.updateTask(t.id, { deliverable: { kind: 'code', summary: 'Deployed the pipeline release', ref: 'abc1234' } }, CLIENT);
  const done = agency.setTaskStatus(t.id, 'done', 'shipped', CLIENT);
  check('P3 a task reaches done once a deliverable names what it produced',
    done.ok === true && done.task.status === 'done', JSON.stringify(done.errors));
}

console.log('--- D3: the review lane has one way in and two ways out ---');
{
  const p = rec(agency.createProject({ name: 'D3 review lane' }));
  must(p && p.id, 'the project must be created');
  const agent = (id, matrixRole) => ({ id, kind: 'agent', matrixRole, name: matrixRole, scopes: ['board', 'approve'] });
  const mk = (title, phase, role) => rec(agency.createTask({
    title, projectId: p.id, phase: phase || 'Review', role: role || 'quality_assurance', estimateHours: 4,
  }));

  const lane = mk('D3 lane rules');
  must(lane && lane.id, 'the lane task must be created');

  const early = agency.setTaskStatus(lane.id, 'review', 'ready', CLIENT);
  check('D3 work is submitted for review from in_progress',
    early.ok === false && early.reason === 'invalid_transition', JSON.stringify(early.errors));

  agency.setTaskStatus(lane.id, 'in_progress', 'working', CLIENT);
  const stranger = agency.setTaskStatus(lane.id, 'review', 'ready', agent('qa', 'quality_assurance'));
  check('D3 a role outside the task may not submit the work for review',
    stranger.ok === false && stranger.reason === 'not_the_executor', JSON.stringify(stranger.errors));

  const submitted = agency.setTaskStatus(lane.id, 'review', 'ready', CLIENT);
  check('D3 the office may submit finished work for review',
    submitted.ok === true && submitted.task.status === 'review', JSON.stringify(submitted.errors));

  const sideways = agency.setTaskStatus(lane.id, 'ready', 'nope', CLIENT);
  check('D3 a task in review leaves the lane only as done or in_progress',
    sideways.ok === false && sideways.reason === 'invalid_transition', JSON.stringify(sideways.errors));

  const verifier = agency.setTaskStatus(lane.id, 'done', 'accepted', agent('qa', 'quality_assurance'));
  check('D3 a role that only verifies may not accept the work',
    verifier.ok === false && verifier.reason === 'not_an_acceptor', JSON.stringify(verifier.errors));

  // Changes requested: the acceptor sends the work back to the executor.
  const sentBack = agency.setTaskStatus(lane.id, 'in_progress', 'changes requested', CLIENT);
  check('D3 the acceptor may request changes and send the work back',
    sentBack.ok === true && sentBack.task.status === 'in_progress'
      && sentBack.task.acceptanceStatus === 'changes_requested', JSON.stringify(sentBack.errors));

  // The executor may not accept its own work (P7).
  const own = mk('D3 self acceptance', 'Planning', 'product_owner_product_manager');
  must(own && own.id, 'the own-work task must be created');
  agency.setTaskStatus(own.id, 'in_progress', 'working', CLIENT);
  agency.assignTask(own.id, 'po', CLIENT);
  agency.setTaskStatus(own.id, 'review', 'ready', CLIENT);
  const selfVerdict = agency.setTaskStatus(own.id, 'done', 'accepted', agent('po', 'product_owner_product_manager'));
  check('D3 the executor may not accept its own work',
    selfVerdict.ok === false && selfVerdict.reason === 'self_acceptance_forbidden', JSON.stringify(selfVerdict.errors));

  // The acceptor closes the lane, and the verdict is recorded.
  agency.updateTask(lane.id, { deliverable: { kind: 'doc', summary: 'The lane artifact', ref: 'agency.js' } }, CLIENT);
  agency.setTaskStatus(lane.id, 'in_progress', 'working', CLIENT);
  agency.setTaskStatus(lane.id, 'review', 'ready', CLIENT);
  const accepted = agency.setTaskStatus(lane.id, 'done', 'accepted', CLIENT);
  check('D3 the acceptor closes the lane and the verdict is recorded',
    accepted.ok === true && accepted.task.status === 'done'
      && accepted.task.acceptanceStatus === 'accepted', JSON.stringify(accepted.errors));

  // The acceptance lane does not open a gate the phase still holds (F-03).
  const gated = mk('D3 gated phase', 'Deployment', 'devops_sre');
  must(gated && gated.id, 'the gated task must be created');
  agency.setTaskStatus(gated.id, 'in_progress', 'working', CLIENT);
  agency.setTaskStatus(gated.id, 'review', 'ready', CLIENT);
  agency.updateTask(gated.id, { deliverable: { kind: 'code', summary: 'Deployed the release', ref: 'abc1234' } }, CLIENT);
  const gatedVerdict = agency.setTaskStatus(gated.id, 'done', 'accepted', CLIENT);
  check('D3 the acceptance lane does not close a task whose phase gate is unsigned',
    gatedVerdict.ok === false && gatedVerdict.reason === 'gate_pending', JSON.stringify(gatedVerdict.errors));

  // A task that reached the gated phase legitimately carries the signed gate.
  const walked = rec(agency.createTask({
    title: 'D3 gated phase signed off',
    projectId: p.id,
    phase: 'Review',
    role: 'quality_assurance',
    estimateHours: 4,
  }));
  must(walked && walked.id, 'the walked task must be created');
  const signed = agency.approveGate(walked.id, 'security_signoff', 'security_operations_soc');
  check('D3 the gate for the next phase can be signed off', signed.ok === true, JSON.stringify(signed.errors));
  const stepped = agency.advanceTask(walked.id, ORCH);
  must(stepped.ok === true, `the task must advance to the gated phase: ${JSON.stringify(stepped.errors)}`);
  agency.setTaskStatus(walked.id, 'in_progress', 'working', CLIENT);
  agency.setTaskStatus(walked.id, 'review', 'ready', CLIENT);
  agency.updateTask(walked.id, { deliverable: { kind: 'code', summary: 'Deployed the release', ref: 'abc1234' } }, CLIENT);
  const walkedVerdict = agency.setTaskStatus(walked.id, 'done', 'accepted', CLIENT);
  check('D3 a task in a gated phase is accepted once the gate is signed off',
    walkedVerdict.ok === true && walkedVerdict.task.status === 'done', JSON.stringify(walkedVerdict.errors));

  // A task that already sits in a gated phase carries that phase's gate: the
  // gate to sign belongs to the phase the task is in, not only to the next
  // one. Without this, a task created directly in a gated phase could never
  // be signed off and could never leave the phase.
  const inGate = mk('D3 gate of the phase the task is in', 'Development', 'software_engineer');
  must(inGate && inGate.id, 'the task in the gated phase must be created');
  const designSigned = agency.approveGate(inGate.id, 'design_approval', 'ui_ux_designer');
  check('D3 the gate of the phase the task is in can be signed off',
    designSigned.ok === true && designSigned.task.gates.design_approval === 'approved',
    JSON.stringify(designSigned.errors));
  const wrongApprover = mk('D3 gate refused for the wrong role', 'Development', 'software_engineer');
  const refusedApprover = agency.approveGate(wrongApprover.id, 'design_approval', 'software_engineer');
  check('D3 a role outside the gate approvers is refused',
    refusedApprover.ok === false && refusedApprover.reason === 'role_not_approver',
    JSON.stringify(refusedApprover.errors));
  const otherPhase = mk('D3 gate of an unrelated phase', 'Review', 'quality_assurance');
  const noSuchGate = agency.approveGate(otherPhase.id, 'design_approval', 'ui_ux_designer');
  check('D3 a gate of neither the current nor the next phase is refused',
    noSuchGate.ok === false && noSuchGate.reason === 'gate_not_next_phase',
    JSON.stringify(noSuchGate.errors));
  const ungated = mk('D3 gate of an ungated phase pair', 'Planning', 'product_owner_product_manager');
  const noGateAtAll = agency.approveGate(ungated.id, 'design_approval', 'ui_ux_designer');
  check('D3 a phase pair with no gate at all has nothing to approve',
    noGateAtAll.ok === false && noGateAtAll.reason === 'no_gate_for_phase',
    JSON.stringify(noGateAtAll.errors));
  const lastPhase = mk('D3 gate of the last phase', 'Operations', 'it_support_service_desk');
  const noNextPhase = agency.approveGate(lastPhase.id, 'design_approval', 'ui_ux_designer');
  check('D3 a task in the last phase has no next phase to gate',
    noNextPhase.ok === false && noNextPhase.reason === 'no_next_phase',
    JSON.stringify(noNextPhase.errors));

  // The PATCH route obeys the same table as the status route.
  const patched = mk('D3 patch route', 'Planning', 'product_owner_product_manager');
  must(patched && patched.id, 'the patch task must be created');
  const patchDone = agency.updateTask(patched.id, { status: 'done' }, CLIENT);
  check('D3 a PATCH may not close a task outside the review lane',
    patchDone.ok === false && patchDone.reason === 'completion_requires_advance', JSON.stringify(patchDone.errors));
  agency.setTaskStatus(patched.id, 'in_progress', 'working', CLIENT);
  agency.setTaskStatus(patched.id, 'review', 'ready', CLIENT);
  const patchAccepted = agency.updateTask(patched.id, {
    deliverable: { kind: 'doc', summary: 'Patched artifact', ref: 'agency.js' },
    status: 'done',
  }, CLIENT);
  check('D3 a PATCH that carries the deliverable closes the lane',
    patchAccepted.ok === true && patchAccepted.task.status === 'done', JSON.stringify(patchAccepted.errors));

  // A refused patch leaves the task exactly as it was.
  const untouched = mk('D3 refused patch', 'Planning', 'product_owner_product_manager');
  must(untouched && untouched.id, 'the untouched task must be created');
  const refused = agency.updateTask(untouched.id, {
    title: 'Renamed by a refused patch',
    status: 'done',
  }, CLIENT);
  check('D3 a refused patch does not change the task',
    refused.ok === false && agency.state().tasks.find((x) => x.id === untouched.id).title === 'D3 refused patch',
    JSON.stringify(refused.errors));
}

console.log('--- P4: a project reaches done only with every criterion met ---');
{
  // (a) one criterion of two is met.
  const p4a = toDelivering('P4 one criterion unmet', [CRIT_A, CRIT_B]);
  const t4a = doneTask(p4a.id, 'P4 delivered work');
  const v4a = agency.verifyCriterion(p4a.id, 'c1', true, EVIDENCE, { metBy: [t4a.id] });
  must(v4a.ok === true, `the criterion must be verifiable: ${JSON.stringify(v4a.errors)}`);
  const accept4a = agency.transitionProject(p4a.id, 'acceptance', { actingRole: PO });
  must(accept4a.ok === true, `the PO must be able to accept: ${JSON.stringify(accept4a.errors)}`);
  const done4a = agency.transitionProject(p4a.id, 'done', { actingRole: PO });
  check('P4 a project cannot reach done while a criterion is unmet',
    done4a.ok === false && done4a.reason === 'acceptance_not_met', JSON.stringify(done4a.errors));
  check('P4 the refused project stays in acceptance',
    agency.projectDetail(p4a.id).project.status === 'acceptance',
    agency.projectDetail(p4a.id).project.status);

  // (b) the criterion is met, but the task it cites is not done.
  const p4b = toDelivering('P4 cited task unfinished');
  const t4b = rec(agency.createTask({
    title: 'P4 unfinished work',
    projectId: p4b.id,
    phase: 'Operations',
    role: roleFor('Operations', 'it_support_service_desk'),
    estimateHours: 4,
  }));
  must(t4b && t4b.id, 'the cited task must be created');
  const v4b = agency.verifyCriterion(p4b.id, 'c1', true, EVIDENCE, { metBy: [t4b.id] });
  must(v4b.ok === true, `the criterion must be verifiable: ${JSON.stringify(v4b.errors)}`);
  const accept4b = agency.transitionProject(p4b.id, 'acceptance', { actingRole: PO });
  must(accept4b.ok === true, `the PO must be able to accept: ${JSON.stringify(accept4b.errors)}`);
  const done4b = agency.transitionProject(p4b.id, 'done', { actingRole: PO });
  check('P4 a criterion met by a task that is not done does not open the done gate',
    done4b.ok === false && done4b.reason === 'acceptance_not_met' && /not done/i.test(JSON.stringify(done4b.errors)),
    JSON.stringify(done4b.errors));

  // (c) every criterion met and every cited task done.
  const p4c = toDelivering('P4 fully met');
  const t4c = doneTask(p4c.id, 'P4 complete work');
  const v4c = agency.verifyCriterion(p4c.id, 'c1', true, EVIDENCE, { metBy: [t4c.id] });
  must(v4c.ok === true, `the criterion must be verifiable: ${JSON.stringify(v4c.errors)}`);
  const accept4c = agency.transitionProject(p4c.id, 'acceptance', { actingRole: PO });
  must(accept4c.ok === true, `the PO must be able to accept: ${JSON.stringify(accept4c.errors)}`);
  const done4c = agency.transitionProject(p4c.id, 'done', { actingRole: PO });
  check('P4 a project with every criterion met reaches done',
    done4c.ok === true && done4c.project.status === 'done', JSON.stringify(done4c.errors));
  const progress = agency.projectDetail(p4c.id).project.progress;
  check('P4 the closed project reports every criterion met',
    progress.criteriaMet === progress.criteriaTotal && progress.criteriaOutstanding === 0,
    JSON.stringify({ met: progress.criteriaMet, total: progress.criteriaTotal }));
}

console.log('--- P4: a project that closes leaves no active sprint behind it ---');
{
  // A sprint outlives its project unless the project takes it with it. The
  // close happens in the project's own transition, so the board never shows an
  // active sprint under a project that is done or cancelled.
  const p = toDelivering('P4 sprint closure project');
  const sprint = rec(agency.createSprint({ projectId: p.id, name: 'P4 sprint closure' }));
  must(sprint && sprint.id, 'the sprint must be created');
  check('P4 the sprint is the active sprint of the open project',
    !!agency.activeSprint(p.id) && agency.activeSprint(p.id).id === sprint.id,
    JSON.stringify(agency.activeSprint(p.id)));

  const t = doneTask(p.id, 'P4 sprint closure work');
  check('P4 the work of a live project joins the active sprint',
    agency.state().tasks.find((x) => x.id === t.id).sprintId === sprint.id,
    agency.state().tasks.find((x) => x.id === t.id).sprintId);

  const v = agency.verifyCriterion(p.id, 'c1', true, EVIDENCE, { metBy: [t.id] });
  must(v.ok === true, `the criterion must be verifiable: ${JSON.stringify(v.errors)}`);
  const accept = agency.transitionProject(p.id, 'acceptance', { actingRole: PO });
  must(accept.ok === true, `the PO must be able to accept: ${JSON.stringify(accept.errors)}`);
  const done = agency.transitionProject(p.id, 'done', { actingRole: PO });
  must(done.ok === true, `the PO must be able to close: ${JSON.stringify(done.errors)}`);

  check('P4 a project that reaches done leaves no active sprint',
    !agency.state().sprints.some((s) => s.projectId === p.id && s.status === 'active'),
    JSON.stringify(agency.state().sprints.filter((s) => s.projectId === p.id)));
  const closed = agency.state().sprints.find((s) => s.id === sprint.id);
  check('P4 the sprint is closed with the project and says why',
    !!closed && closed.status === 'completed' && !!closed.completedAt
      && /reached done/.test(closed.closedReason || '')
      && (closed.closedReason || '').includes(p.name),
    JSON.stringify(closed));
  check('P4 the closed project hands out no sprint',
    agency.activeSprint(p.id) === null, JSON.stringify(agency.activeSprint(p.id)));

  const after = rec(agency.createTask({
    title: 'P4 work after the close',
    projectId: p.id,
    phase: 'Planning',
    role: PO,
    estimateHours: 4,
  }));
  must(after && after.id, 'the task must be created');
  check('P4 a task created for the closed project carries no sprint',
    after.sprintId === null, JSON.stringify(after.sprintId));

  // Cancelling a project closes its sprint the same way.
  const pc = toDelivering('P4 cancelled sprint closure');
  const sprintC = rec(agency.createSprint({ projectId: pc.id, name: 'P4 cancelled sprint' }));
  must(sprintC && sprintC.id, 'the sprint of the cancelled project must be created');
  const cancelled = agency.transitionProject(pc.id, 'cancelled', { actingRole: ORCH });
  must(cancelled.ok === true, `the project must be cancellable: ${JSON.stringify(cancelled.errors)}`);
  check('P4 a cancelled project leaves no active sprint',
    !agency.state().sprints.some((s) => s.projectId === pc.id && s.status === 'active'),
    JSON.stringify(agency.state().sprints.filter((s) => s.projectId === pc.id)));
  check('P4 the cancelled project hands out no sprint',
    agency.activeSprint(pc.id) === null, JSON.stringify(agency.activeSprint(pc.id)));
}

console.log('--- P5: a task lives in a sprint of its own project ---');
{
  const p5a = rec(agency.createProject({ name: 'P5 project A' }));
  // P1: a sprint may only be opened for a project that is already plannable.
  const p5b = toDelivering('P5 project B');
  const sprint = rec(agency.createSprint({ projectId: p5b.id, name: 'P5 sprint B' }));
  const cross = agency.createTask({
    title: 'P5 cross-project task',
    projectId: p5a.id,
    sprintId: sprint.id,
    phase: 'Planning',
    role: PO,
    estimateHours: 4,
  });
  check('P5 a task cannot join a sprint of another project',
    cross.ok === false && cross.reason === 'sprint_project_mismatch', JSON.stringify(cross));
  check('P5 the refused task was not created',
    !agency.state().tasks.some((t) => t.title === 'P5 cross-project task'),
    'a task from another project was stored');
}

console.log('--- P6: metrics are project-scoped ---');
{
  const p6a = rec(agency.createProject({ name: 'P6 project A' }));
  const p6b = rec(agency.createProject({ name: 'P6 project B' }));
  agency.createTask({ title: 'P6 A task', projectId: p6a.id, phase: 'Planning', role: PO, estimateHours: 4 });
  agency.createTask({ title: 'P6 B task one', projectId: p6b.id, phase: 'Planning', role: PO, estimateHours: 4 });
  agency.createTask({ title: 'P6 B task two', projectId: p6b.id, phase: 'Planning', role: PO, estimateHours: 4 });

  const mA = agency.metrics(p6a.id);
  const mB = agency.metrics(p6b.id);
  check('P6 metrics(projectId) count only that project\'s tasks',
    !!mA.project && mA.project.id === p6a.id && mA.throughput.open === 1 && mA.throughput.completed === 0,
    JSON.stringify({ project: mA.project && mA.project.id, throughput: mA.throughput }));
  check('P6 two projects do not share a task count',
    mB.throughput.open === 2 && mA.throughput.open !== mB.throughput.open,
    JSON.stringify({ a: mA.throughput, b: mB.throughput }));
  check('P6 the report names the project it describes',
    !!mB.project && mB.project.id === p6b.id, JSON.stringify(mB.project && mB.project.id));

  const mDefault = agency.metrics();
  check('P6 metrics() without a projectId defaults to a live project',
    !!mDefault.project && ['planning', 'delivering', 'acceptance'].includes(mDefault.project.status),
    JSON.stringify(mDefault.project && mDefault.project.status));

  const listed = agency.listProjects();
  check('P6 listProjects reports every project with its own status and progress',
    listed.ok === true &&
      listed.projects.length === agency.state().projects.length &&
      listed.projects.every((p) => typeof p.status === 'string' && typeof p.criteriaTotal === 'number'),
    `${listed.projects.length} of ${agency.state().projects.length} projects`);
}

console.log('--- P7: the role that produced the delivery may not accept it ---');
{
  const p = toDelivering('P7 self acceptance');
  // The Product Owner authored the work the criterion cites.
  const poWork = doneTask(p.id, 'P7 PO authored the checklist', PO, 'Planning');
  const verified = agency.verifyCriterion(p.id, 'c1', true, EVIDENCE, { metBy: [poWork.id] });
  check('P7 a criterion can cite the delivering role\'s own task',
    verified.ok === true, JSON.stringify(verified.errors));

  const selfAccept = agency.transitionProject(p.id, 'acceptance', { actingRole: PO });
  check('P7 the role that produced the evidence may not accept it',
    selfAccept.ok === false && selfAccept.reason === 'self_acceptance', JSON.stringify(selfAccept.errors));
  check('P7 the refused acceptance leaves the project in delivering',
    agency.projectDetail(p.id).project.status === 'delivering',
    agency.projectDetail(p.id).project.status);

  const clientAccept = agency.transitionProject(p.id, 'acceptance', { actingRole: CLIENT });
  check('P7 an authorised acceptor that did not produce the evidence may accept',
    clientAccept.ok === true && clientAccept.project.status === 'acceptance',
    JSON.stringify(clientAccept.errors));
}

console.log('--- P8: only the Product Owner or the client may accept ---');
{
  const p = toDelivering('P8 acceptor authority');
  const refused = agency.transitionProject(p.id, 'acceptance', { actingRole: 'software_engineer' });
  check('P8 a role outside the acceptor list may not accept',
    refused.ok === false && refused.reason === 'acceptor_not_authorised', JSON.stringify(refused.errors));
  check('P8 the refused acceptance leaves the project in delivering',
    agency.projectDetail(p.id).project.status === 'delivering',
    agency.projectDetail(p.id).project.status);

  // The Product Owner accepts: the record does not claim the owner ratified it.
  const pPo = toDelivering('P8 PO acceptance');
  const tPo = doneTask(pPo.id, 'P8 delivered work');
  agency.verifyCriterion(pPo.id, 'c1', true, EVIDENCE, { metBy: [tPo.id] });
  const acceptPo = agency.transitionProject(pPo.id, 'acceptance', { actingRole: PO });
  must(acceptPo.ok === true, `the PO must be able to accept: ${JSON.stringify(acceptPo.errors)}`);
  const closePo = agency.transitionProject(pPo.id, 'done', { actingRole: PO });
  must(closePo.ok === true, `the PO must be able to close: ${JSON.stringify(closePo.errors)}`);
  const poRecord = agency.projectDetail(pPo.id).project;
  check('P8 a Product Owner acceptance is not recorded as ratified',
    poRecord.acceptedBy === PO && poRecord.ratified === false,
    JSON.stringify({ acceptedBy: poRecord.acceptedBy, ratified: poRecord.ratified }));

  // The client accepts on the owner's behalf: that IS recorded as ratification.
  const pClient = toDelivering('P8 client acceptance');
  const tClient = doneTask(pClient.id, 'P8 client delivered work');
  agency.verifyCriterion(pClient.id, 'c1', true, EVIDENCE, { metBy: [tClient.id] });
  const acceptClient = agency.transitionProject(pClient.id, 'acceptance', { actingRole: CLIENT });
  must(acceptClient.ok === true, `the client must be able to accept: ${JSON.stringify(acceptClient.errors)}`);
  const closeClient = agency.transitionProject(pClient.id, 'done', { actingRole: CLIENT });
  must(closeClient.ok === true, `the client must be able to close: ${JSON.stringify(closeClient.errors)}`);
  const clientRecord = agency.projectDetail(pClient.id).project;
  check('P8 a client acceptance is recorded as ratified',
    clientRecord.acceptedBy === CLIENT && clientRecord.ratified === true,
    JSON.stringify({ acceptedBy: clientRecord.acceptedBy, ratified: clientRecord.ratified }));
}

console.log('--- P9: the Orchestrator owns the timeline and may not bypass the stage order ---');
{
  const p = rec(agency.createProject({ name: 'P9 orchestrator sequencing' }));
  must(p && p.id, 'the project must be created');

  const skip = agency.transitionProject(p.id, 'delivering', { actingRole: ORCH });
  check('P9 the Orchestrator may not skip a stage',
    skip.ok === false && skip.reason === 'illegal_project_transition', JSON.stringify(skip.errors));
  check('P9 the refused move leaves the project in registered',
    agency.projectDetail(p.id).project.status === 'registered',
    agency.projectDetail(p.id).project.status);

  // An explicit sequencing flag does not unlock an illegal stage jump.
  const sequenced = agency.transitionProject(p.id, 'delivering', {
    actingRole: ORCH,
    sequenced: true,
    sequence: [p.id],
  });
  check('P9 an explicit sequencing flag does not unlock an illegal stage jump',
    sequenced.ok === false && sequenced.reason === 'illegal_project_transition', JSON.stringify(sequenced.errors));

  const poJump = agency.transitionProject(p.id, 'done', { actingRole: PO });
  check('P9 no role may jump the stage order',
    poJump.ok === false && poJump.reason === 'illegal_project_transition', JSON.stringify(poJump.errors));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
