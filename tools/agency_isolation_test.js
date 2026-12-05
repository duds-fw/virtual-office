'use strict';
/**
 * agency_isolation_test.js — the cross-project isolation regression suite.
 *
 * The office runs several projects at once (design doc §6). This suite proves
 * the boundary between two of them: a task, a sprint, a metric or a stage
 * move made in project A may never be visible in project B, and a refusal at
 * the boundary may never half-apply.
 *
 * Both projects are built through the engine's own API (agency.js) — no state
 * file is written by hand — and every assertion reads a production surface:
 * projectDetail, listProjects, metrics, currentStandup and state.
 *
 * What is deliberately NOT asserted: office-wide numbers. Capacity, token
 * spend and escalations are shared across projects by design (§6: "Capacity
 * is per role, shared across projects"), so a write in project A legitimately
 * moves them. The isolation claim is about project-scoped data only.
 *
 * Runs against an isolated state directory so it never touches live office
 * data (state/agency.json).
 *   AGENCY_STATE_DIR=/tmp/agency-isolation-test node tools/agency_isolation_test.js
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
const STATE = prepareState('/tmp/agency-isolation-test');

const agency = require(path.join(__dirname, '..', 'agency.js'));

// The caller the mutating engine routes require. Without one they refuse
// with `caller_required`, so the suite acts as the office's own agent — the
// same shape the office's rules harness uses.
const CALLER = { id: 'test', kind: 'agent', matrixRole: 'software_engineer', name: 'test', scopes: ['board', 'approve'] };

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

// The write path consults its caller: a role may write only the work that is
// its own, and the office may write the board. The callers below are the
// roles the fixtures belong to, plus the office itself.
const OFFICE = { id: 'owner', kind: 'owner', matrixRole: 'client', name: 'Owner', scopes: ['board', 'client'] };
function roleCaller(matrixRole) {
  // The roster's own principal for the role, so the caller is the agent that
  // owns the work rather than a look-alike: the write path reads the caller.
  const agent = agency.ROSTER.find((a) => a.matrixRole === matrixRole);
  return {
    id: agent ? agent.id : matrixRole,
    kind: 'agent',
    matrixRole,
    name: agent ? agent.name : matrixRole,
    scopes: ['board'],
  };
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

// Falsifiable checklist texts — one claim, a checkable subject, no goal words.
const CRIT_A = [
  { id: 'ac_1', text: 'The GET /api/agency/projects endpoint returns HTTP 200 with a JSON array of projects.' },
  { id: 'ac_2', text: 'The POST /api/agency/task endpoint stores a task record whose projectId field names the project.' },
];
const CRIT_B = [
  { id: 'ac_1', text: 'The GET /api/agency/metrics endpoint returns a JSON object with a project field.' },
  { id: 'ac_2', text: 'The POST /api/agency/sprint endpoint stores a sprint record whose projectId field names the project.' },
];

// The office's own project (seeded with the agency build backlog) is a third
// project in the room: registering another project must not move its work.
const SEED_PROJECT = agency.state().projects[0];
const SEED_TASK_IDS = agency.state().tasks.map((t) => t.id);
must(SEED_PROJECT && SEED_PROJECT.id, 'the office must have its own project');
must(SEED_TASK_IDS.length > 0, 'the office must have its own backlog');

/** Register a project and walk it to `planning` through the stage machine. */
function toPlanning(opts, criteria) {
  const p = rec(agency.createProject(opts));
  must(p && p.id, `the project "${opts.name}" must be created`);
  const triaged = agency.transitionProject(p.id, 'triaged', { actingRole: ORCH });
  must(triaged.ok === true, `${opts.name} must be triaged: ${JSON.stringify(triaged.errors)}`);
  const set = agency.setAcceptanceCriteria(p.id, criteria);
  must(set.ok === true, `${opts.name} must get a falsifiable checklist: ${JSON.stringify(set.errors)}`);
  const planning = agency.transitionProject(p.id, 'planning', { actingRole: ORCH });
  must(planning.ok === true, `${opts.name} must reach planning: ${JSON.stringify(planning.errors)}`);
  return p;
}

// Two projects, different names and different tiers (budget, client).
const A = toPlanning(
  { name: 'Aurora Checkout Platform', goal: 'Ship the checkout platform for enterprise accounts.', client: 'enterprise', budgetHours: 480 },
  CRIT_A
);
const B = toPlanning(
  { name: 'Borealis Billing Console', goal: 'Ship the billing console for standard accounts.', client: 'standard', budgetHours: 120 },
  CRIT_B
);

const sprintA = rec(agency.createSprint({ projectId: A.id, name: 'Aurora Sprint 1', goal: 'Cut the first Aurora release candidate.' }));
const sprintB = rec(agency.createSprint({ projectId: B.id, name: 'Borealis Sprint 1', goal: 'Cut the first Borealis release candidate.' }));
must(sprintA && sprintA.id && sprintB && sprintB.id, 'both projects must open their own sprint');

// The work of each project sits with a different set of agents, so a project's
// standup digest is assembled from its own tasks only.
const tA1 = rec(agency.createTask({ title: 'Aurora checkout design', projectId: A.id, sprintId: sprintA.id, phase: 'Design', role: 'ui_ux_designer', estimateHours: 4 }));
const tA2 = rec(agency.createTask({ title: 'Aurora checkout build', projectId: A.id, sprintId: sprintA.id, phase: 'Development', role: 'software_engineer', estimateHours: 8 }));
const tA3 = rec(agency.createTask({ title: 'Aurora checkout runbook', projectId: A.id, sprintId: sprintA.id, phase: 'Operations', role: roleFor('Operations', 'it_support_service_desk'), estimateHours: 4 }));
const tB1 = rec(agency.createTask({ title: 'Borealis billing engine', projectId: B.id, sprintId: sprintB.id, phase: 'Development', role: 'ai_engineer', estimateHours: 8 }));
const tB2 = rec(agency.createTask({ title: 'Borealis billing schema', projectId: B.id, sprintId: sprintB.id, phase: 'Design', role: 'database_engineer', estimateHours: 4 }));
const tB3 = rec(agency.createTask({ title: 'Borealis billing hardening', projectId: B.id, sprintId: sprintB.id, phase: 'Operations', role: 'network_and_security', estimateHours: 4 }));
must([tA1, tA2, tA3, tB1, tB2, tB3].every((t) => t && t.id), 'every task must be created');

const A_TASK_IDS = [tA1.id, tA2.id, tA3.id];
const B_TASK_IDS = [tB1.id, tB2.id, tB3.id];
const A_TITLES = [tA1.title, tA2.title, tA3.title];
const B_TITLES = [tB1.title, tB2.title, tB3.title];

/** The task list a project's board view shows. */
function tasksOf(projectId) {
  const d = agency.projectDetail(projectId);
  must(d && d.ok === true, `the detail of project ${projectId} must be readable`);
  return d.tasks;
}

/** The list entry a project has in the project list. */
function listEntry(projectId) {
  const l = agency.listProjects();
  const e = l.projects.find((p) => p.id === projectId);
  must(!!e, `project ${projectId} must be listed`);
  return e;
}

function idsOf(list) {
  return list.map((t) => t.id).sort();
}

/**
 * The project-scoped part of a metrics report: the numbers that describe one
 * project. Office-wide numbers (capacity, tokens, escalations) are shared by
 * design and are not part of the isolation claim.
 */
function scopedMetrics(projectId) {
  const m = agency.metrics(projectId);
  return {
    project: m.project && {
      id: m.project.id, status: m.project.status,
      tasksTotal: m.project.tasksTotal, tasksDone: m.project.tasksDone,
      hoursSpent: m.project.hoursSpent,
      criteriaTotal: m.project.criteriaTotal, criteriaMet: m.project.criteriaMet,
    },
    throughput: { completed: m.throughput.completed, open: m.throughput.open },
    velocity: m.velocity.map((v) => ({
      sprintId: v.sprintId, committedPoints: v.committedPoints,
      completedPoints: v.completedPoints, completedHours: v.completedHours,
    })),
    currentSprint: m.currentSprint && {
      id: m.currentSprint.id, totalTasks: m.currentSprint.totalTasks,
      doneTasks: m.currentSprint.doneTasks, openTasks: m.currentSprint.openTasks,
      blockedTasks: m.currentSprint.blockedTasks, inProgressTasks: m.currentSprint.inProgressTasks,
    },
    sla: { completedOnTime: m.sla.completedOnTime, completedTotal: m.sla.completedTotal },
    defects: { count: m.defects.count },
  };
}

/**
 * The standup digest of one project: the standup lines of the agents who
 * carry that project's work. The office's standup is one line per agent, so
 * a project's digest is exactly what its own tasks put on the board.
 */
function standupDigest(projectId) {
  const s = agency.currentStandup();
  const owners = new Set(
    agency.state().tasks.filter((t) => t.projectId === projectId && t.ownerId).map((t) => t.ownerId)
  );
  const titles = [];
  for (const a of s.agents) {
    if (!owners.has(a.agentId)) continue;
    titles.push(...a.done, ...a.inProgress, ...a.blockers.map((b) => b.title));
  }
  return titles;
}

/** The titles on one agent's standup line. */
function standupLine(agentId) {
  const a = agency.currentStandup().agents.find((x) => x.agentId === agentId);
  must(!!a, `the standup must carry a line for ${agentId}`);
  return [...a.done, ...a.inProgress, ...a.blockers.map((b) => b.title)];
}

console.log('--- board views are scoped to their project ---');
{
  const bTasks = tasksOf(B.id);
  check('isolation: a task of project A is absent from project B\'s task list',
    !bTasks.some((t) => A_TASK_IDS.includes(t.id)) && bTasks.every((t) => B_TASK_IDS.includes(t.id)),
    JSON.stringify(idsOf(bTasks)));

  const aTasks = tasksOf(A.id);
  check('isolation: a task of project B is absent from project A\'s task list',
    !aTasks.some((t) => B_TASK_IDS.includes(t.id)) && aTasks.every((t) => A_TASK_IDS.includes(t.id)),
    JSON.stringify(idsOf(aTasks)));

  check('isolation: project A\'s board names none of project B\'s task titles',
    !aTasks.some((t) => B_TITLES.includes(t.title)),
    JSON.stringify(aTasks.map((t) => t.title)));

  check('isolation: project B\'s board names none of project A\'s task titles',
    !bTasks.some((t) => A_TITLES.includes(t.title)),
    JSON.stringify(bTasks.map((t) => t.title)));

  const board = agency.state();
  check('isolation: every task in the office carries the project it was created for',
    board.tasks.every((t) => !!t.projectId && board.projects.some((p) => p.id === t.projectId)) &&
    board.tasks.filter((t) => A_TASK_IDS.includes(t.id)).every((t) => t.projectId === A.id) &&
    board.tasks.filter((t) => B_TASK_IDS.includes(t.id)).every((t) => t.projectId === B.id));

  check('isolation: registering another project leaves the office\'s own backlog on its own project',
    board.tasks.filter((t) => t.projectId === SEED_PROJECT.id).length === SEED_TASK_IDS.length &&
    SEED_TASK_IDS.every((id) => board.tasks.some((t) => t.id === id && t.projectId === SEED_PROJECT.id)),
    `seed=${SEED_TASK_IDS.length}`);
}

console.log('--- a task may not cross the sprint boundary ---');
{
  const cross = agency.createTask({
    title: 'Aurora task in a Borealis sprint', projectId: A.id, sprintId: sprintB.id,
    phase: 'Design', role: 'ui_ux_designer', estimateHours: 4,
  });
  check('isolation: a task created in project A with project B\'s sprint is refused',
    !!cross && cross.ok === false && cross.reason === 'sprint_project_mismatch',
    JSON.stringify(cross));

  const board = agency.state();
  check('isolation: the refused cross-project task is not created',
    !board.tasks.some((t) => t.title === 'Aurora task in a Borealis sprint') &&
    board.tasks.filter((t) => t.projectId === A.id).length === 3,
    `a=${board.tasks.filter((t) => t.projectId === A.id).length}`);

  const cross2 = agency.createTask({
    title: 'Borealis task in an Aurora sprint', projectId: B.id, sprintId: sprintA.id,
    phase: 'Design', role: 'database_engineer', estimateHours: 4,
  });
  check('isolation: a task created in project B with project A\'s sprint is refused',
    !!cross2 && cross2.ok === false && cross2.reason === 'sprint_project_mismatch',
    JSON.stringify(cross2));

  const board2 = agency.state();
  check('isolation: the refused cross-project task on project B is not created',
    !board2.tasks.some((t) => t.title === 'Borealis task in an Aurora sprint') &&
    board2.tasks.filter((t) => t.projectId === B.id).length === 3,
    `b=${board2.tasks.filter((t) => t.projectId === B.id).length}`);

  const move = agency.updateTask(tA1.id, { sprintId: sprintB.id }, roleCaller('ui_ux_designer'));
  const tA1After = agency.state().tasks.find((t) => t.id === tA1.id);
  check('isolation: a task of project A cannot be moved into project B\'s sprint',
    !!move && move.ok === false && move.reason === 'sprint_project_mismatch' && tA1After.sprintId === sprintA.id,
    JSON.stringify(move));

  const move2 = agency.updateTask(tB2.id, { sprintId: sprintA.id }, roleCaller('database_engineer'));
  const tB2After = agency.state().tasks.find((t) => t.id === tB2.id);
  check('isolation: a task of project B cannot be moved into project A\'s sprint',
    !!move2 && move2.ok === false && move2.reason === 'sprint_project_mismatch' && tB2After.sprintId === sprintB.id,
    JSON.stringify(move2));

  const rehome = agency.updateTask(tA2.id, { projectId: B.id }, CALLER);
  const tA2After = agency.state().tasks.find((t) => t.id === tA2.id);
  check('isolation: a task of project A cannot be re-homed into project B',
    !!rehome && rehome.ok === false && rehome.reason === 'project_mismatch' && tA2After.projectId === A.id,
    JSON.stringify(rehome));

  const board3 = agency.state();
  check('isolation: every sprint holds only the tasks of its own project',
    board3.sprints.every((s) =>
      board3.tasks.filter((t) => t.sprintId === s.id).every((t) => t.projectId === s.projectId)));

  check('isolation: the two projects own separate active sprints',
    sprintA.projectId === A.id && sprintB.projectId === B.id && sprintA.id !== sprintB.id &&
    sprintA.status === 'active' && sprintB.status === 'active');
}

console.log('--- metrics are scoped to their project ---');
{
  const mA = agency.metrics(A.id);
  const mB = agency.metrics(B.id);

  check('isolation: metrics for project A count only project A\'s tasks',
    mA.throughput.open === 3 && mA.throughput.completed === 0,
    JSON.stringify(mA.throughput));

  check('isolation: metrics for project B count only project B\'s tasks',
    mB.throughput.open === 3 && mB.throughput.completed === 0,
    JSON.stringify(mB.throughput));

  const officeOpen = agency.state().tasks.filter((t) => t.status !== 'done').length;
  check('isolation: neither scoped report is the office-wide task count',
    mA.throughput.open + mB.throughput.open < officeOpen,
    `scoped=${mA.throughput.open + mB.throughput.open} office=${officeOpen}`);

  check('isolation: the metrics report of project A names project A',
    !!mA.project && mA.project.id === A.id && mA.project.name === A.name,
    JSON.stringify(mA.project && mA.project.id));

  check('isolation: the metrics report of project B names project B',
    !!mB.project && mB.project.id === B.id && mB.project.name === B.name,
    JSON.stringify(mB.project && mB.project.id));

  check('isolation: the sprint project A reports is project A\'s own sprint',
    !!mA.currentSprint && mA.currentSprint.id === sprintA.id &&
    !!mB.currentSprint && mB.currentSprint.id === sprintB.id,
    JSON.stringify([mA.currentSprint && mA.currentSprint.id, mB.currentSprint && mB.currentSprint.id]));

  check('isolation: the velocity history of project A lists only project A\'s sprints',
    mA.velocity.length === 1 && mA.velocity[0].sprintId === sprintA.id &&
    !mA.velocity.some((v) => v.sprintId === sprintB.id),
    JSON.stringify(mA.velocity.map((v) => v.sprintId)));

  check('isolation: the velocity history of project B lists only project B\'s sprints',
    mB.velocity.length === 1 && mB.velocity[0].sprintId === sprintB.id &&
    !mB.velocity.some((v) => v.sprintId === sprintA.id),
    JSON.stringify(mB.velocity.map((v) => v.sprintId)));

  check('isolation: the progress of project A counts only project A\'s tasks',
    mA.project.tasksTotal === 3 && mA.project.tasksDone === 0 && mA.project.hoursSpent === 0,
    JSON.stringify([mA.project.tasksTotal, mA.project.tasksDone, mA.project.hoursSpent]));
}

console.log('--- the standup digest does not cross projects ---');
{
  const a1 = agency.assignTask(tA1.id);
  must(a1 && a1.ok === true, `the task "${tA1.title}" must be assigned: ${JSON.stringify(a1)}`);
  agency.setTaskStatus(tA1.id, 'in_progress', undefined, roleCaller('ui_ux_designer'));

  const b1 = agency.assignTask(tB1.id);
  must(b1 && b1.ok === true, `the task "${tB1.title}" must be assigned: ${JSON.stringify(b1)}`);
  agency.setTaskStatus(tB1.id, 'in_progress', undefined, roleCaller('ai_engineer'));

  const b2 = agency.assignTask(tB2.id);
  must(b2 && b2.ok === true, `the task "${tB2.title}" must be assigned: ${JSON.stringify(b2)}`);
  agency.setTaskStatus(tB2.id, 'blocked', 'waiting for the Borealis data review', OFFICE);

  const digestA = standupDigest(A.id);
  const digestB = standupDigest(B.id);

  check('isolation: the standup digest for project A names project A\'s work',
    digestA.length > 0 && digestA.includes(tA1.title),
    JSON.stringify(digestA));

  check('isolation: the standup digest for project A contains none of project B\'s task titles',
    digestA.length > 0 && !digestA.some((t) => B_TITLES.includes(t)),
    JSON.stringify(digestA));

  check('isolation: the standup digest for project B contains none of project A\'s task titles',
    digestB.length > 0 && !digestB.some((t) => A_TITLES.includes(t)),
    JSON.stringify(digestB));

  const lineA = standupLine(a1.agentId);
  check('isolation: the standup line of project A\'s owner carries only project A\'s titles',
    lineA.length > 0 && lineA.includes(tA1.title) && lineA.every((t) => A_TITLES.includes(t)),
    JSON.stringify(lineA));

  const lineB = standupLine(b1.agentId);
  check('isolation: the standup line of project B\'s owner carries only project B\'s titles',
    lineB.length > 0 && lineB.includes(tB1.title) && lineB.every((t) => B_TITLES.includes(t)),
    JSON.stringify(lineB));
}

console.log('--- a write in project A does not disturb project B ---');
{
  const bBefore = scopedMetrics(B.id);
  const bStatusBefore = listEntry(B.id).status;
  const bTasksBefore = idsOf(tasksOf(B.id));
  const listBefore = agency.listProjects().projects.map((p) => ({
    id: p.id, status: p.status, tasksTotal: p.tasksTotal, tasksDone: p.tasksDone,
  }));
  const verdictBefore = JSON.stringify(agency.pipeline.canTransition(
    agency.projectDetail(B.id).project.status, 'acceptance',
    {
      actingRole: PO,
      project: agency.projectDetail(B.id).project,
      criteria: agency.projectDetail(B.id).project.acceptanceCriteria,
      tasksById: agency.tasksById(agency.state()),
      sprints: agency.state().sprints,
    }
  ));

  const assign = agency.assignTask(tA2.id);
  must(assign && assign.ok === true, `the task "${tA2.title}" must be assigned: ${JSON.stringify(assign)}`);
  check('isolation: assigning a task in project A does not change project B\'s metrics',
    JSON.stringify(scopedMetrics(B.id)) === JSON.stringify(bBefore));

  const advance = agency.advanceTask(tA2.id, roleCaller('software_engineer'));
  must(advance && advance.ok === true, `the task "${tA2.title}" must advance: ${JSON.stringify(advance)}`);
  check('isolation: advancing a task in project A does not change project B\'s metrics',
    JSON.stringify(scopedMetrics(B.id)) === JSON.stringify(bBefore));

  // The advance moved the task into Review, so the role that owns it now is
  // the one that writes its status.
  const statusChange = agency.setTaskStatus(tA2.id, 'in_progress', undefined, roleCaller('quality_assurance'));
  must(statusChange && statusChange.ok === true, `the task "${tA2.title}" must change status`);
  check('isolation: a status change in project A does not change project B\'s metrics',
    JSON.stringify(scopedMetrics(B.id)) === JSON.stringify(bBefore));

  const aCompletedBefore = agency.metrics(A.id).throughput.completed;
  const bCompletedBefore = agency.metrics(B.id).throughput.completed;
  const closed = agency.updateTask(tA3.id, {
    deliverable: { kind: 'doc', summary: 'Aurora runbook published in docs/aurora' },
  }, roleCaller(roleFor('Operations', 'it_support_service_desk')));
  must(closed && closed.ok === true, `the deliverable of "${tA3.title}" must be recorded: ${JSON.stringify(closed)}`);
  // A task in its last phase closes through advance (D3): the acceptance lane
  // is the other way in, and this task was never in review to accept.
  const done = agency.advanceTask(tA3.id, roleCaller(roleFor('Operations', 'it_support_service_desk')));
  must(done && done.ok === true, `the task "${tA3.title}" must reach done: ${JSON.stringify(done)}`);

  check('isolation: closing a task in project A raises only project A\'s completed count',
    agency.metrics(A.id).throughput.completed === aCompletedBefore + 1 &&
    agency.metrics(B.id).throughput.completed === bCompletedBefore,
    JSON.stringify([agency.metrics(A.id).throughput.completed, agency.metrics(B.id).throughput.completed]));

  check('isolation: closing a task in project A does not change project B\'s metrics',
    JSON.stringify(scopedMetrics(B.id)) === JSON.stringify(bBefore));

  check('isolation: closing a task in project A does not change project B\'s stage',
    listEntry(B.id).status === bStatusBefore && bStatusBefore === 'planning' &&
    agency.projectDetail(B.id).project.status === 'planning',
    listEntry(B.id).status);

  check('isolation: closing a task in project A does not change project B\'s task list',
    JSON.stringify(idsOf(tasksOf(B.id))) === JSON.stringify(bTasksBefore) &&
    agency.state().tasks.filter((t) => B_TASK_IDS.includes(t.id)).every((t) => t.status !== 'done'),
    JSON.stringify(idsOf(tasksOf(B.id))));

  const delivering = agency.transitionProject(A.id, 'delivering', { actingRole: ORCH });
  must(delivering.ok === true, `project A must reach delivering: ${JSON.stringify(delivering.errors)}`);
  check('isolation: a stage move on project A does not move project B\'s stage machine',
    listEntry(B.id).status === 'planning' && agency.projectDetail(B.id).project.status === 'planning' &&
    agency.projectDetail(A.id).project.status === 'delivering',
    agency.projectDetail(B.id).project.status);

  check('isolation: a stage move on project A does not change project B\'s metrics',
    JSON.stringify(scopedMetrics(B.id)) === JSON.stringify(bBefore));

  const verdictAfter = JSON.stringify(agency.pipeline.canTransition(
    agency.projectDetail(B.id).project.status, 'acceptance',
    {
      actingRole: PO,
      project: agency.projectDetail(B.id).project,
      criteria: agency.projectDetail(B.id).project.acceptanceCriteria,
      tasksById: agency.tasksById(agency.state()),
      sprints: agency.state().sprints,
    }
  ));
  check('isolation: the stage machine verdict for project B is unchanged by writes on project A',
    verdictAfter === verdictBefore,
    verdictAfter);

  const listAfter = agency.listProjects().projects.map((p) => ({
    id: p.id, status: p.status, tasksTotal: p.tasksTotal, tasksDone: p.tasksDone,
  }));
  const bEntryBefore = listBefore.find((p) => p.id === B.id);
  const bEntryAfter = listAfter.find((p) => p.id === B.id);
  check('isolation: the project list is not disturbed by a write on project A',
    listAfter.length === listBefore.length &&
    listAfter.map((p) => p.id).join(',') === listBefore.map((p) => p.id).join(',') &&
    JSON.stringify(bEntryAfter) === JSON.stringify(bEntryBefore),
    JSON.stringify(listAfter));
}

console.log('--- a write in project B does not disturb project A ---');
{
  const aBefore = scopedMetrics(A.id);
  const aStatusBefore = listEntry(A.id).status;

  const advance = agency.advanceTask(tB1.id, roleCaller('ai_engineer'));
  must(advance && advance.ok === true, `the task "${tB1.title}" must advance: ${JSON.stringify(advance)}`);
  check('isolation: advancing a task in project B does not change project A\'s metrics',
    JSON.stringify(scopedMetrics(A.id)) === JSON.stringify(aBefore));

  const aCompletedBefore = agency.metrics(A.id).throughput.completed;
  const bCompletedBefore = agency.metrics(B.id).throughput.completed;
  const closed = agency.updateTask(tB3.id, {
    deliverable: { kind: 'doc', summary: 'Borealis hardening report published in docs/borealis' },
  }, roleCaller('network_and_security'));
  must(closed && closed.ok === true, `the deliverable of "${tB3.title}" must be recorded: ${JSON.stringify(closed)}`);
  // A task in its last phase closes through advance (D3) — see above.
  const done = agency.advanceTask(tB3.id, roleCaller('network_and_security'));
  must(done && done.ok === true, `the task "${tB3.title}" must reach done: ${JSON.stringify(done)}`);

  check('isolation: closing a task in project B raises only project B\'s completed count',
    agency.metrics(B.id).throughput.completed === bCompletedBefore + 1 &&
    agency.metrics(A.id).throughput.completed === aCompletedBefore,
    JSON.stringify([agency.metrics(A.id).throughput.completed, agency.metrics(B.id).throughput.completed]));

  check('isolation: closing a task in project B does not change project A\'s metrics',
    JSON.stringify(scopedMetrics(A.id)) === JSON.stringify(aBefore));

  check('isolation: closing a task in project B does not change project A\'s stage',
    listEntry(A.id).status === aStatusBefore && agency.projectDetail(A.id).project.status === aStatusBefore,
    listEntry(A.id).status);

  check('isolation: the closed work of the two projects is counted separately',
    agency.metrics(A.id).sla.completedTotal === 1 && agency.metrics(B.id).sla.completedTotal === 1 &&
    agency.metrics(A.id).defects.count === 0 && agency.metrics(B.id).defects.count === 0,
    JSON.stringify([agency.metrics(A.id).sla.completedTotal, agency.metrics(B.id).sla.completedTotal]));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
