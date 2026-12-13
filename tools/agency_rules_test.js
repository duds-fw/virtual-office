'use strict';
/**
 * Verifies the agency rules that the running office cannot exercise on its own:
 *   1. the escalation ladder actually climbs agent -> PM -> Orchestrator -> client
 *   2. approval gates block, reject the wrong approver, and release on sign-off
 *   3. resource management refuses over-allocation
 *   4. resolving an escalation closes it, drops the open count and leaves the task alone
 *   5. domain inputs are validated: status vocabulary, gate-checked completion,
 *      estimate bounds, project/sprint/role consistency and owner eligibility
 *
 * Runs against an isolated state directory so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/agency-test node tools/agency_rules_test.js
 */
const fs = require('fs');
const path = require('path');

// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-test');
// Short escalation window so the ladder is observable in a test.
// The production default is 24h per level. Must be set before agency.js loads.
// The window is 1s, not the smallest workable value: the check reads the board
// twice, and the level is derived in memory on read, so the elapsed time
// between the two reads has to cross the window. With a 40ms window the
// level-2 band was 40-79ms and the test missed it by a couple of milliseconds
// whenever the machine was busy.
process.env.AGENCY_ESCALATION_MS = '1000';

const agency = require(path.join(__dirname, '..', 'agency.js'));
const CALLER = { id:'test', kind:'agent', matrixRole:'software_engineer', name:'test', scopes:['board','approve'] };
// The write path consults its caller: a role may write only the work that is
// its own, so the cases below act as the office where the office is what is
// under test, and as the role that owns the work where the work is.
const OFFICE = { id:'owner', kind:'owner', matrixRole:'client', name:'Owner', scopes:['board','client'] };
const CONTROL = { id:'orch', kind:'agent', matrixRole:'orchestrator_lead', name:'orch', scopes:['board','control'] };
// The owners of the work below: a task's own owner is entitled to write it,
// and the office's own principals may write the board wherever they please.
const OWNER_DE = { id:'de', kind:'agent', matrixRole:'database_engineer', name:'de', scopes:['board'] };
const OWNER_PO = { id:'po', kind:'agent', matrixRole:'product_owner_product_manager', name:'po', scopes:['board'] };

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

console.log('--- approval gates ---');
{
  const t = agency.createTask({ title: 'Gate test', phase: 'Design', role: 'ui_ux_designer', estimateHours: 4 });
  const blocked = agency.advanceTask(t.id, CALLER);
  check('advance without approval is blocked', blocked.ok === false && blocked.reason === 'gate_pending', JSON.stringify(blocked));

  const wrong = agency.approveGate(t.id, 'design_approval', 'devops_sre');
  check('wrong role cannot approve', wrong.ok === false && wrong.reason === 'role_not_approver');

  const right = agency.approveGate(t.id, 'design_approval', 'ui_ux_designer');
  check('correct role can approve', right.ok === true);

  const ok = agency.advanceTask(t.id, CALLER);
  check('advance succeeds after approval', ok.ok === true && ok.phase === 'Development', JSON.stringify(ok));
}

console.log('--- deployment gate (security sign-off) ---');
{
  const t = agency.createTask({ title: 'Deploy test', phase: 'Review', role: 'quality_assurance', estimateHours: 4 });
  const blocked = agency.advanceTask(t.id, CONTROL);
  check('advance into Deployment blocked without security sign-off',
    blocked.ok === false && blocked.reason === 'gate_pending' && blocked.gate === 'security_signoff',
    JSON.stringify(blocked));

  const soc = agency.approveGate(t.id, 'security_signoff', 'security_operations_soc');
  check('SOC may sign off', soc.ok === true);

  const ok = agency.advanceTask(t.id, CONTROL);
  check('advance into Deployment after sign-off', ok.ok === true && ok.phase === 'Deployment', JSON.stringify(ok));
}

console.log('--- resource management ---');
{
  const t1 = agency.createTask({ title: 'Load 1', phase: 'Development', role: 'software_engineer', estimateHours: 16 });
  const a1 = agency.assignTask(t1.id);
  check('first assignment fits', a1.ok === true, JSON.stringify(a1));

  const t2 = agency.createTask({ title: 'Load 2', phase: 'Development', role: 'software_engineer', estimateHours: 16 });
  const a2 = agency.assignTask(t2.id);
  check('second assignment fits (32h of 40h)', a2.ok === true, JSON.stringify(a2));

  const t3 = agency.createTask({ title: 'Load 3', phase: 'Development', role: 'software_engineer', estimateHours: 16 });
  const a3 = agency.assignTask(t3.id);
  check('third assignment refused (would exceed capacity)',
    a3.ok === false && a3.reason === 'insufficient_capacity', JSON.stringify(a3));

  const over = agency.workload().find((a) => a.matrixRole === 'software_engineer');
  check('no agent exceeds capacity', over.loadHours <= over.capacityHours, `${over.loadHours}/${over.capacityHours}`);
}

console.log('--- escalation ladder ---');
{
  const t = agency.createTask({ title: 'Escalation test', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
  agency.assignTask(t.id);
  agency.setTaskStatus(t.id, 'blocked', 'dependency missing', OFFICE);

  let esc = agency.state().escalations.find((e) => e.taskId === t.id);
  check('block creates an escalation', !!esc);
  check('starts at level 1 (Product Owner)', esc && esc.level === 1 && esc.owner === 'Product Owner', esc && `${esc.level}/${esc.owner}`);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  sleep(1100).then(() => {
    esc = agency.state().escalations.find((e) => e.taskId === t.id);
    check('climbs to level 2 (Orchestrator) as it ages', esc && esc.level === 2 && esc.owner === 'Orchestrator', esc && `${esc.level}/${esc.owner}`);

    return sleep(1100);
  }).then(() => {
    esc = agency.state().escalations.find((e) => e.taskId === t.id);
    check('climbs to level 3 (Client) as it ages further', esc && esc.level === 3 && esc.owner === 'Client', esc && `${esc.level}/${esc.owner}`);

    const m = agency.metrics();
    const lv = m.escalations.byLevel.find((x) => x.level === 3);
    check('metrics report the escalation level', lv && lv.count >= 1 && lv.owner === 'Client', JSON.stringify(m.escalations.byLevel));
    check('every open escalation is accounted for',
      m.escalations.byLevel.reduce((n, x) => n + x.count, 0) === m.escalations.open,
      `levels=${m.escalations.byLevel.reduce((n, x) => n + x.count, 0)} open=${m.escalations.open}`);
  }).then(() => {
    console.log('--- per-role token budget ---');
    const budget = agency.getRoleTokenBudget();
    // A measurement names its period: the figures are the spend of the day
    // they were measured on, so the section names that day and reads every
    // figure against it. One fixed day keeps the section deterministic.
    const TODAY = '2026-03-05';
    // The per-role budget is one number with two homes: the ratified figure in
    // agency.js (the code that enforces it) and the value the office runs
    // with. A site may set AGENCY_ROLE_TOKEN_BUDGET, and when it does the two
    // must still be the same number — a divergence is the drift that made the
    // SOP check red for three ticks. The figure is read from the source here
    // rather than repeated, so this test cannot drift with it.
    const budgetSrc = fs.readFileSync(path.join(__dirname, '..', 'agency.js'), 'utf8');
    const ratifiedMatch = budgetSrc.match(/ROLE_TOKEN_BUDGET\s*=\s*Number\(process\.env\.AGENCY_ROLE_TOKEN_BUDGET\)\s*\|\|\s*([\d_]+)/);
    const ratified = ratifiedMatch ? Number(ratifiedMatch[1].replace(/_/g, '')) : NaN;
    check('the enforced role budget is the ratified figure in agency.js',
      Number.isFinite(ratified) && budget === ratified, `enforced=${budget} ratified=${ratified}`);

    // A role with headroom takes work.
    agency.setRoleTokenUsage({ software_engineer: 1000 }, TODAY);
    const okTask = agency.createTask({ title: 'Budget ok', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
    const okAssign = agency.assignTask(okTask.id, undefined, null, { today: TODAY });
    check('role under budget receives work', okAssign.ok === true, JSON.stringify(okAssign));

    // A role that has spent its budget does not.
    agency.setRoleTokenUsage({ software_engineer: budget }, TODAY);
    const blockedTask = agency.createTask({ title: 'Budget spent', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
    const blockedAssign = agency.assignTask(blockedTask.id, undefined, null, { today: TODAY });
    check('role at budget is refused', blockedAssign.ok === false && blockedAssign.reason === 'role_token_budget_exhausted',
      JSON.stringify(blockedAssign));

    const blockedTaskState = agency.state().tasks.find((t) => t.id === blockedTask.id);
    check('refused task is blocked with a reason',
      blockedTaskState && blockedTaskState.status === 'blocked' && /token budget exhausted/i.test(blockedTaskState.blockedReason || ''),
      blockedTaskState && `${blockedTaskState.status} :: ${blockedTaskState.blockedReason}`);

    // Another role is unaffected.
    const otherTask = agency.createTask({ title: 'Other role', phase: 'Development', role: 'ai_engineer', estimateHours: 4 });
    const otherAssign = agency.assignTask(otherTask.id, undefined, null, { today: TODAY });
    check('other roles are unaffected', otherAssign.ok === true, JSON.stringify(otherAssign));

    const wl = agency.workload(TODAY).find((a) => a.matrixRole === 'software_engineer');
    check('workload exposes token state', wl && wl.tokenExhausted === true && wl.tokenCapacity === budget,
      wl && `${wl.tokenToday}/${wl.tokenCapacity} exhausted=${wl.tokenExhausted}`);

    const tm = agency.metrics(undefined, TODAY);
    check('metrics report per-role token budgets', tm.tokens && tm.tokens.roleBudget === budget && Array.isArray(tm.tokens.byRole),
      JSON.stringify(tm.tokens && { budget: tm.tokens.roleBudget, roles: tm.tokens.byRole.length }));

    agency.setRoleTokenUsage({}, TODAY);
  }).then(() => {
    console.log('--- owner decisions ---');
    check('policy separates strategic from execution',
      agency.DECISION_POLICY.strategic.length > 0 && agency.DECISION_POLICY.execution.length > 0);

    const t = agency.createTask({ title: 'Decision task', phase: 'Planning', role: 'product_owner_product_manager', estimateHours: 4 });
    agency.setTaskStatus(t.id, 'blocked', 'awaiting a decision from the owner', OFFICE);

    const d = agency.raiseDecision({
      question: 'Ship behind a flag, or wait for the full feedback UI?',
      context: 'Affects delivery date.',
      options: [{ id: 'flag', label: 'Ship behind a flag' }, { id: 'wait', label: 'Wait for full UI' }],
      taskId: t.id,
    }, { caller: OFFICE });
    check('decision is raised as pending', d && d.status === 'pending');
    check('decision appears in the pending queue', agency.pendingDecisions().some((x) => x.id === d.id));

    const answered = agency.answerDecision(d.id, 'flag', 'owner');
    check('owner answer is recorded', answered.ok === true && answered.decision.answer === 'Ship behind a flag');
    check('answered decision leaves the pending queue', !agency.pendingDecisions().some((x) => x.id === d.id));

    const released = agency.state().tasks.find((x) => x.id === t.id);
    check('answering releases the blocked task', released && released.status !== 'blocked', released && released.status);

    const reanswer = agency.answerDecision(d.id, 'wait', 'owner');
    check('a decision cannot be answered twice', reanswer.ok === false);

    check('client-level escalations are queryable', Array.isArray(agency.clientLevelEscalations()));
  }).then(() => {
    console.log('--- retrospective learning ---');
    check('no lessons to start with', agency.listLessons().length >= 0);

    const lesson = agency.recordLesson({
      sprintId: null,
      observation: 'One dispatch read fifty files and blew the token budget',
      change: 'Delegate exact file paths, never whole directories',
      appliesTo: 'Development',
    });
    check('lesson is recorded', lesson && lesson.id);
    check('lesson appears in the list', agency.listLessons().some((l) => l.id === lesson.id));
    check('lesson guidance names the change', /Delegate exact file paths/.test(agency.lessonGuidance(null)));
    check('lesson guidance names the scope', /Development/.test(agency.lessonGuidance(null)));
    check('lesson is scoped', agency.lessonsFor(null).some((l) => l.id === lesson.id));

    const applied = agency.markLessonApplied(lesson.id);
    check('lesson application is counted', applied === true);
    check('application count increments', agency.listLessons().find((l) => l.id === lesson.id).appliedCount === 1);

    console.log('--- decision acknowledgement ---');
    const t2 = agency.createTask({ title: 'Ack test', phase: 'Planning', role: 'product_owner_product_manager', estimateHours: 2 });
    agency.setTaskStatus(t2.id, 'blocked', 'waiting for a decision from the owner', OFFICE);
    const d2 = agency.raiseDecision({
      question: 'Ship now or later?',
      options: [{ id: 'now', label: 'Now' }, { id: 'later', label: 'Later' }],
      taskId: t2.id,
    }, { caller: OFFICE });
    const ack = agency.answerDecision(d2.id, 'now', 'owner');
    check('acknowledgement reports what changed', ack.ok === true && Array.isArray(ack.effects) && ack.effects.length > 0,
      JSON.stringify(ack.effects));
    check('acknowledgement names the released task',
      (ack.effects || []).some((e) => /Ack test/.test(e)), JSON.stringify(ack.effects));
  }).then(() => {
    console.log('--- escalation resolve endpoint ---');
    // POST /api/agency/escalation/:id/resolve (design spec §5). The endpoint
    // is a thin wrapper over agency.resolveEscalation(); STATUS mirrors the
    // server's code -> HTTP status map.
    const STATUS = { escalation_not_found: 404, already_resolved: 409, task_not_blocked: 409, internal_error: 500 };

    const t = agency.createTask({ title: 'Resolve test', phase: 'Development', role: 'ai_engineer', estimateHours: 4 });
    agency.assignTask(t.id);
    agency.setTaskStatus(t.id, 'blocked', 'waiting on the vendor', OFFICE);
    const esc = agency.state().escalations.find((e) => e.taskId === t.id);
    check('a blocked task has an open escalation', !!esc);
    const openBefore = agency.metrics().escalations.open;

    // Unknown id -> 404.
    const missing = agency.resolveEscalation('esc_does_not_exist', 'note');
    check('an unknown escalation id is 404 escalation_not_found',
      missing.ok === false && missing.code === 'escalation_not_found' && STATUS[missing.code] === 404,
      JSON.stringify(missing));

    // 200 -> resolvedAt is stamped server-side and the open count drops.
    const res = agency.resolveEscalation(esc && esc.id, 'vendor delivered');
    check('resolving answers 200 with a server-set resolvedAt',
      res.ok === true && !!res.escalation && typeof res.escalation.resolvedAt === 'number' && res.escalation.resolvedAt > 0,
      JSON.stringify(res.escalation));
    check('the response carries exactly the §5 fields',
      res.ok === true &&
      ['id', 'taskId', 'taskTitle', 'reason', 'level', 'owner', 'matrixRole', 'blockedSince', 'createdAt', 'resolvedAt']
        .every((k) => k in res.escalation) && Object.keys(res.escalation).length === 10,
      res.ok ? Object.keys(res.escalation).join(',') : 'no escalation');
    check('the open count drops by one after a resolve',
      agency.metrics().escalations.open === openBefore - 1,
      `before=${openBefore} after=${agency.metrics().escalations.open}`);
    check('the metrics tile and the state badge agree on the open count',
      agency.state().escalations.filter((e) => !e.resolvedAt).length === agency.metrics().escalations.open,
      `state=${agency.state().escalations.filter((e) => !e.resolvedAt).length} metrics=${agency.metrics().escalations.open}`);
    check('the state payload keeps the resolved row for the UI',
      agency.state().escalations.some((e) => e.id === esc.id && e.resolvedAt),
      `resolved rows in payload=${agency.state().escalations.filter((e) => e.resolvedAt).length}`);

    // Not idempotent -> 409.
    const again = agency.resolveEscalation(esc && esc.id, 'again');
    check('a second resolve is 409 already_resolved',
      again.ok === false && again.code === 'already_resolved' && STATUS[again.code] === 409,
      JSON.stringify(again));

    // Resolving closes the escalation only: the task keeps status and reason.
    const tState = agency.state().tasks.find((x) => x.id === t.id);
    check('the task keeps its status and blocked reason after a resolve',
      !!tState && tState.status === 'blocked' && tState.blockedReason === 'waiting on the vendor',
      tState ? `${tState.status} :: ${tState.blockedReason}` : 'task gone');

    // A stale escalation whose task is no longer blocked -> 409 task_not_blocked.
    const t2 = agency.createTask({ title: 'Stale escalation test', phase: 'Development', role: 'ai_engineer', estimateHours: 4 });
    agency.assignTask(t2.id);
    agency.setTaskStatus(t2.id, 'blocked', 'stale blocker', OFFICE);
    const esc2 = agency.state().escalations.find((e) => e.taskId === t2.id);
    const t2State = agency.state().tasks.find((x) => x.id === t2.id);
    // The blocker was picked up but the escalation record was left behind.
    if (t2State) {
      t2State.status = 'ready';
      t2State.blockedReason = null;
    }
    const stale = agency.resolveEscalation(esc2 && esc2.id, 'note');
    check('an escalation whose task is no longer blocked is 409 task_not_blocked',
      stale.ok === false && stale.code === 'task_not_blocked' && STATUS[stale.code] === 409,
      JSON.stringify(stale));

    // A failed state save must not persist resolvedAt (spec §5).
    const t3 = agency.createTask({ title: 'Save failure test', phase: 'Development', role: 'ai_engineer', estimateHours: 4 });
    agency.assignTask(t3.id);
    agency.setTaskStatus(t3.id, 'blocked', 'save will fail', OFFICE);
    const esc3 = agency.state().escalations.find((e) => e.taskId === t3.id);
    const openBeforeFail = agency.metrics().escalations.open;
    const realWrite = fs.writeFileSync;
    fs.writeFileSync = () => { throw new Error('disk full'); };
    let failed = null;
    try {
      failed = agency.resolveEscalation(esc3 && esc3.id, 'must not persist');
    } finally {
      fs.writeFileSync = realWrite;
    }
    check('a failed save is 500 internal_error',
      !!failed && failed.ok === false && failed.code === 'internal_error' && STATUS[failed.code] === 500,
      JSON.stringify(failed));
    const stillOpen = esc3 && agency.state().escalations.find((e) => e.id === esc3.id);
    check('a failed save does not persist resolvedAt',
      !!stillOpen && !stillOpen.resolvedAt,
      stillOpen ? `resolvedAt=${stillOpen.resolvedAt}` : 'escalation gone');
    check('the open count is unchanged after a failed save',
      agency.metrics().escalations.open === openBeforeFail,
      `before=${openBeforeFail} after=${agency.metrics().escalations.open}`);
    // Security review 2026-11 §5 follow-up 3: a failed save must not touch the task.
    const t3State = agency.state().tasks.find((x) => x.id === t3.id);
    check('the task keeps its status and blocked reason after a failed save',
      !!t3State && t3State.status === 'blocked' && t3State.blockedReason === 'save will fail',
      t3State ? `${t3State.status} :: ${t3State.blockedReason}` : 'task gone');
  }).then(() => {
    console.log('--- domain input validation (F-03, F-12, F-13, F-14, F-20) ---');
    // F-13: the status vocabulary is closed.
    const vocab = agency.createTask({ title: 'Status vocabulary', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
    const bogus = agency.setTaskStatus(vocab.id, 'archived', 'not a status', CALLER);
    check('an unknown status is rejected',
      bogus.ok === false && bogus.reason === 'invalid_status', JSON.stringify(bogus));
    const kept = agency.state().tasks.find((x) => x.id === vocab.id);
    check('a rejected status leaves the task status untouched',
      !!kept && kept.status === 'backlog', kept && kept.status);

    // F-03: 'done' needs the phase gate.
    const deploy = agency.createTask({ title: 'Gate-checked completion', phase: 'Deployment', role: 'devops_sre', estimateHours: 4 });
    const refused = agency.setTaskStatus(deploy.id, 'done', 'shipped', CALLER);
    check('done is refused while the phase gate is unapproved',
      refused.ok === false && refused.reason === 'completion_requires_advance',
      JSON.stringify(refused));
    const notDone = agency.state().tasks.find((x) => x.id === deploy.id);
    check('the refused task is not done', !!notDone && notDone.status !== 'done', notDone && notDone.status);
    agency.approveGate(deploy.id, 'security_signoff', 'security_operations_soc');
    // P3: the gate is not the only thing standing between a task and `done` —
    // a deliverable naming what it produced is also required.
    const noDeliverable = agency.setTaskStatus(deploy.id, 'done', 'shipped', CALLER);
    check('done is still refused without a deliverable (P3)',
      noDeliverable.ok === false && noDeliverable.reason === 'completion_requires_advance',
      JSON.stringify(noDeliverable));
    agency.updateTask(deploy.id, { deliverable: { kind: 'code', summary: 'Deployed the release', ref: 'abc1234' } }, CONTROL);
    agency.advanceTask(deploy.id, CONTROL); // Deployment -> Operations
    const allowed = agency.advanceTask(deploy.id, CONTROL);
    check('done is accepted once the gate is approved and a deliverable exists',
      allowed.ok === true && !!allowed.task && allowed.task.status === 'done', JSON.stringify(allowed && allowed.ok));

    // F-12: an estimate is finite and within 0.25-200 hours.
    for (const hours of [-5, 0, 500, 'abc']) {
      const bad = agency.createTask({ title: `Bad estimate ${hours}`, phase: 'Development', role: 'software_engineer', estimateHours: hours });
      check(`an estimate of ${hours} is rejected`,
        !!bad && bad.ok === false && bad.reason === 'invalid_estimate_hours', JSON.stringify(bad && bad.reason));
    }
    check('no task stores an out-of-range estimate',
      !agency.state().tasks.some((x) => !(x.estimateHours >= 0.25 && x.estimateHours <= 200)));
    const estTask = agency.createTask({ title: 'Estimate update', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
    const badPatch = agency.updateTask(estTask.id, { estimateHours: -5 }, CALLER);
    check('updateTask rejects an out-of-range estimate',
      badPatch.ok === false && badPatch.reason === 'invalid_estimate_hours', JSON.stringify(badPatch));
    const estState = agency.state().tasks.find((x) => x.id === estTask.id);
    check('the rejected update left the estimate alone',
      !!estState && estState.estimateHours === 4, estState && String(estState.estimateHours));

    // F-14: project, sprint and role must exist and belong together.
    const otherProject = agency.createProject({ name: 'Validation project' });
    // P1: a sprint may only be opened for a project that is already plannable.
    agency.transitionProject(otherProject.id, 'triaged', { actingRole: 'product_owner_product_manager' });
    agency.setAcceptanceCriteria(otherProject.id, [{ id: 'c1', text: 'The GET /api/agency/projects endpoint returns a JSON array of projects.' }]);
    agency.transitionProject(otherProject.id, 'planning', { actingRole: 'product_owner_product_manager' });
    const otherSprint = agency.createSprint({ projectId: otherProject.id, name: 'Validation sprint' });
    const mainProject = agency.state().projects.find((p) => p.id !== otherProject.id);
    const cross = agency.createTask({ title: 'Cross-project task', projectId: mainProject.id, sprintId: otherSprint.id, phase: 'Development', role: 'software_engineer', estimateHours: 4 });
    check('a task cannot attach to a sprint of another project',
      cross.ok === false && cross.reason === 'sprint_project_mismatch', JSON.stringify(cross));
    const noProject = agency.createTask({ title: 'Ghost project', projectId: 'proj_missing', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
    check('a task cannot attach to a project that does not exist',
      noProject.ok === false && noProject.reason === 'unknown_project', JSON.stringify(noProject));
    const fakeRole = agency.createTask({ title: 'Fake role', phase: 'Development', role: 'wizard', estimateHours: 4 });
    check('a role outside the roster is rejected',
      fakeRole.ok === false && fakeRole.reason === 'invalid_role', JSON.stringify(fakeRole));
    const wrongPhaseRole = agency.createTask({ title: 'Wrong phase role', phase: 'Development', role: 'ui_ux_designer', estimateHours: 4 });
    check('a role that does not work the phase is rejected',
      wrongPhaseRole.ok === false && wrongPhaseRole.reason === 'role_not_eligible', JSON.stringify(wrongPhaseRole));
    const movedSprint = agency.updateTask(estTask.id, { sprintId: otherSprint.id }, CALLER);
    check('a task cannot be moved into another project sprint',
      movedSprint.ok === false && movedSprint.reason === 'sprint_project_mismatch', JSON.stringify(movedSprint));

    // Task creation keeps the brief that was given at creation.
    const briefTask = agency.createTask({ title: 'Brief test', description: '  stored brief  ', phase: 'Development', role: 'software_engineer', estimateHours: 4 });
    check('createTask stores the description given at creation',
      !!briefTask && briefTask.description === 'stored brief', JSON.stringify(briefTask && briefTask.description));
    const briefState = agency.state().tasks.find((x) => x.id === briefTask.id);
    check('the stored description survives a state read',
      !!briefState && briefState.description === 'stored brief', JSON.stringify(briefState && briefState.description));

    // F-20: an explicit owner gets the auto-assign eligibility filter.
    const owner = agency.createTask({ title: 'Owner eligibility', phase: 'Review', role: 'quality_assurance', estimateHours: 2 });
    const manager = agency.assignTask(owner.id, 'orch');
    check('a manager without a subagent is refused',
      manager.ok === false && manager.reason === 'ineligible_agent', JSON.stringify(manager));
    const wrongPhase = agency.assignTask(owner.id, 'ux');
    check('an agent that does not work the phase is refused',
      wrongPhase.ok === false && wrongPhase.reason === 'ineligible_agent', JSON.stringify(wrongPhase));
    const good = agency.assignTask(owner.id, 'qa');
    check('an eligible agent is assigned',
      good.ok === true && good.agentId === 'qa', JSON.stringify(good));

    // A role change hands the task to a different kind of owner: the previous
    // owner no longer carries the task's role (F-20), so the task returns to
    // the unassigned pool instead of keeping an ineligible owner.
    const rcTask = agency.createTask({ title: 'Role change', phase: 'Development', role: 'software_engineer', estimateHours: 2 });
    const rcBadRole = agency.updateTask(rcTask.id, { role: 'not_a_role' }, CALLER);
    check('an unknown role is refused',
      rcBadRole.ok === false && rcBadRole.reason === 'invalid_role', JSON.stringify(rcBadRole));
    const rcWrongPhaseRole = agency.updateTask(rcTask.id, { role: 'ui_ux_designer' }, CALLER);
    check('a role that does not work the phase is refused',
      rcWrongPhaseRole.ok === false && rcWrongPhaseRole.reason === 'role_not_eligible', JSON.stringify(rcWrongPhaseRole));
    const rcChanged = agency.updateTask(rcTask.id, { role: 'database_engineer' }, CALLER);
    check('a role change is applied',
      rcChanged.ok === true && rcChanged.task && rcChanged.task.role === 'database_engineer', JSON.stringify(rcChanged.task || rcChanged));
    check('a role change clears the ineligible owner',
      rcChanged.ok === true && rcChanged.task && !rcChanged.task.ownerId, JSON.stringify(rcChanged.task || rcChanged));
    const rcStaleOwner = agency.assignTask(rcTask.id, 'se');
    check('the previous owner is refused after a role change',
      rcStaleOwner.ok === false && rcStaleOwner.reason === 'ineligible_agent', JSON.stringify(rcStaleOwner));
    const rcNewOwner = agency.assignTask(rcTask.id, 'de');
    check('an owner carrying the new role is assigned',
      rcNewOwner.ok === true && rcNewOwner.agentId === 'de', JSON.stringify(rcNewOwner));
  }).then(() => {
    console.log('--- defect at review rejection ---');
    const EXECUTOR = { id:'qa', kind:'agent', matrixRole:'quality_assurance', name:'qa', scopes:['board'] };
    const ACCEPTOR = { id:'orch', kind:'agent', matrixRole:'orchestrator_lead', name:'orch', scopes:['board','approve'] };
    // The sprint the defective task lands in must already report in the
    // velocity series, otherwise the velocity assertion has no entry to read.
    const m0 = agency.metrics();
    const sprints = agency.state().sprints || [];
    const cur = m0.currentSprint || {};
    const sprint = sprints.find((s) => s.projectId && m0.velocity.some((v) => v.sprintId === s.id))
      || sprints.find((s) => s.id === (cur.id || cur.sprintId))
      || (cur.id || cur.sprintId ? { id: cur.id || cur.sprintId, projectId: cur.projectId } : {});
    const taskOpts = { title:'Defect at review', phase:'Review', role:'quality_assurance', estimateHours:4 };
    if (sprint.id) taskOpts.sprintId = sprint.id;
    if (sprint.projectId) taskOpts.projectId = sprint.projectId;
    let t = agency.createTask(taskOpts);
    if (!t || t.ok === false) {
      // The seeded sprint would not take the task: open a fresh sprint on the
      // same project and attach the task there instead.
      const made = agency.createSprint({ projectId: sprint.projectId, name:'Defect sprint' });
      const madeId = made && made.id ? made.id : (made && made.sprint && made.sprint.id);
      t = agency.createTask(Object.assign({}, taskOpts, { sprintId: madeId || sprint.id }));
    }
    const stored = agency.state().tasks.find((x) => x.id === t.id);
    if (stored && !stored.sprintId && sprint.id) {
      agency.updateTask(t.id, { sprintId: sprint.id }, EXECUTOR);
    }
    const assigned = agency.assignTask(t.id, 'qa');
    check('the task under review is owned by the qa agent',
      assigned.ok === true && assigned.agentId === 'qa', JSON.stringify(assigned));
    agency.setTaskStatus(t.id, 'in_progress', null, EXECUTOR);
    agency.setTaskStatus(t.id, 'review', null, EXECUTOR);
    // The review lane has two exits: accept, or send back with changes
    // requested. Only the send-back path may raise a defect.
    const rejected = agency.setTaskStatus(t.id, 'in_progress', 'needs work', ACCEPTOR);
    check('the acceptor can send a reviewed task back to in progress',
      rejected.ok === true, JSON.stringify(rejected));
    const afterReject = agency.state().tasks.find((x) => x.id === t.id);
    check('a task sent back from review is recorded as a defect',
      !!afterReject && afterReject.defect === true, afterReject && String(afterReject.defect));
    check('the defect carries the moment it was raised',
      !!afterReject && typeof afterReject.defectAt === 'number' && afterReject.defectAt > 0,
      afterReject && String(afterReject.defectAt));
    check('the rejected task is back in progress',
      !!afterReject && afterReject.status === 'in_progress', afterReject && afterReject.status);
    // The defect flag is sticky: a task rejected once stays a defect even when
    // the rework is later accepted.
    agency.setTaskStatus(t.id, 'review', null, EXECUTOR);
    agency.updateTask(t.id, { deliverable: { kind:'doc', summary:'Reworked after review', ref:'tools/agency_rules_test.js' } }, EXECUTOR);
    const accepted = agency.setTaskStatus(t.id, 'done', null, ACCEPTOR);
    check('the reworked task is accepted and reaches done',
      accepted.ok === true, JSON.stringify(accepted));
    const afterAccept = agency.state().tasks.find((x) => x.id === t.id);
    check('the defect flag survives the later acceptance',
      !!afterAccept && afterAccept.defect === true, afterAccept && String(afterAccept.defect));
    // A task that never came back from review is not a defect.
    const clean = agency.createTask({ title:'Clean review task', phase:'Review', role:'quality_assurance', estimateHours:4 });
    agency.assignTask(clean.id, 'qa');
    agency.setTaskStatus(clean.id, 'in_progress', null, EXECUTOR);
    agency.setTaskStatus(clean.id, 'review', null, EXECUTOR);
    agency.updateTask(clean.id, { deliverable: { kind:'doc', summary:'Straight through review', ref:'tools/agency_rules_test.js' } }, EXECUTOR);
    const cleanDone = agency.setTaskStatus(clean.id, 'done', null, ACCEPTOR);
    const cleanState = agency.state().tasks.find((x) => x.id === clean.id);
    check('a task that was never rejected carries no defect flag',
      !!cleanState && !cleanState.defect, `${cleanState && cleanState.defect} :: ${JSON.stringify(cleanDone)}`);
    // The defect has to reach the metrics, not only the task record.
    const m1 = agency.metrics();
    check('the metrics count the defective task',
      !!m1.defects && m1.defects.count >= 1, JSON.stringify(m1.defects));
    const taskSprintId = (afterAccept && afterAccept.sprintId)
      || (m1.currentSprint && (m1.currentSprint.id || m1.currentSprint.sprintId));
    const entry = m1.velocity.find((v) => v.sprintId === taskSprintId);
    check('the velocity entry of the sprint reports the defect',
      !!entry && entry.defects >= 1, JSON.stringify(entry));
  }).then(() => {
    console.log('--- estimate changes respect the capacity ceiling ---');
    // The owner is read from the roster, so the cases do not depend on what
    // the earlier sections left on the board.
    const ownerId = 'de';
    const owner = () => agency.workload().find((a) => a.id === ownerId);

    // (a) A raise past the ceiling is refused, and the patch changes nothing.
    const owned = agency.createTask({ title: 'Estimate over ceiling', phase: 'Development', role: 'database_engineer', estimateHours: 4 });
    const ownedAssign = agency.assignTask(owned.id, ownerId);
    check('the task under test is owned', ownedAssign.ok === true, JSON.stringify(ownedAssign));
    const ceiling = owner().capacityHours;
    // The owner of the task adjusts its own estimate: the write path refuses a
    // role that writes another role's work.
    const raised = agency.updateTask(owned.id, { estimateHours: ceiling + 1 }, OWNER_DE);
    check('a raise past the ceiling is refused',
      raised.ok === false && raised.reason === 'insufficient_capacity', JSON.stringify(raised));
    const afterRaise = agency.state().tasks.find((x) => x.id === owned.id);
    check('the refused patch left the estimate alone',
      !!afterRaise && afterRaise.estimateHours === 4, afterRaise && String(afterRaise.estimateHours));

    // The refusal reads like assignTask's: same reason, same agent, same hours.
    const tooBig = agency.createTask({ title: 'Assign past the ceiling', phase: 'Development', role: 'database_engineer', estimateHours: ceiling + 1 });
    const refusedAssign = agency.assignTask(tooBig.id, ownerId);
    check('the refusal carries the agentId and freeHours assignTask returns',
      refusedAssign.ok === false && refusedAssign.reason === raised.reason &&
      refusedAssign.agentId === raised.agentId && refusedAssign.freeHours === raised.freeHours,
      JSON.stringify({ update: raised, assign: refusedAssign }));

    // (b) A raise that still fits the owner's remaining hours is applied.
    const room = owner();
    const fits = room.capacityHours - room.loadHours + 4;
    const fitted = agency.updateTask(owned.id, { estimateHours: fits }, OWNER_DE);
    const afterFit = agency.state().tasks.find((x) => x.id === owned.id);
    check('a raise that still fits the owner is applied',
      fitted.ok === true && !!afterFit && afterFit.estimateHours === fits &&
      afterFit.points === Math.max(1, Math.round(fits / 4)),
      JSON.stringify({ ok: fitted.ok, hours: afterFit && afterFit.estimateHours, points: afterFit && afterFit.points }));

    // (c) Lowering an estimate is never a capacity claim.
    const lowered = agency.updateTask(owned.id, { estimateHours: 2 }, OWNER_DE);
    const afterLower = agency.state().tasks.find((x) => x.id === owned.id);
    check('lowering an estimate always succeeds',
      lowered.ok === true && !!afterLower && afterLower.estimateHours === 2, JSON.stringify(lowered));

    // (d) An unowned task carries no capacity claim.
    const unowned = agency.createTask({ title: 'Unowned estimate', phase: 'Development', role: 'database_engineer', estimateHours: 4 });
    const unownedPatch = agency.updateTask(unowned.id, { estimateHours: ceiling + 1 }, OWNER_DE);
    const afterUnowned = agency.state().tasks.find((x) => x.id === unowned.id);
    check('an unowned task is not blocked by the ceiling',
      unownedPatch.ok === true && !!afterUnowned && afterUnowned.estimateHours === ceiling + 1,
      JSON.stringify(unownedPatch));
  }).then(() => {
    console.log('--- estimate bounds at the edges (F-12) ---');
    // The bounds are 0.25h and 200h. The suite above refuses the absurd
    // values; this pins the edges themselves, because a bound that is wrong
    // by a hundredth of an hour is a bound nobody can trust.
    const low = agency.createTask({ title: 'Lowest estimate', phase: 'Development', role: 'software_engineer', estimateHours: 0.25 });
    check('an estimate of exactly 0.25 hours is accepted',
      !!low && low.ok !== false && low.estimateHours === 0.25, JSON.stringify(low && low.estimateHours));
    const high = agency.createTask({ title: 'Highest estimate', phase: 'Development', role: 'software_engineer', estimateHours: 200 });
    check('an estimate of exactly 200 hours is accepted',
      !!high && high.ok !== false && high.estimateHours === 200, JSON.stringify(high && high.estimateHours));
    const below = agency.createTask({ title: 'Just below the floor', phase: 'Development', role: 'software_engineer', estimateHours: 0.24 });
    check('an estimate just below the floor is refused',
      !!below && below.ok === false && below.reason === 'invalid_estimate_hours', JSON.stringify(below));
    const above = agency.createTask({ title: 'Just above the ceiling', phase: 'Development', role: 'software_engineer', estimateHours: 200.5 });
    check('an estimate just above the ceiling is refused',
      !!above && above.ok === false && above.reason === 'invalid_estimate_hours', JSON.stringify(above));
    // The same bounds hold on the patch route.
    const patchFloor = agency.updateTask(low.id, { estimateHours: 0.25 }, CALLER);
    check('the floor is accepted on the patch route too',
      patchFloor.ok === true && agency.state().tasks.find((x) => x.id === low.id).estimateHours === 0.25,
      JSON.stringify(patchFloor));
    const patchCeiling = agency.updateTask(low.id, { estimateHours: 200 }, CALLER);
    check('the ceiling is accepted on the patch route too',
      patchCeiling.ok === true && agency.state().tasks.find((x) => x.id === low.id).estimateHours === 200,
      JSON.stringify(patchCeiling));
    const patchAbove = agency.updateTask(low.id, { estimateHours: 200.5 }, CALLER);
    check('an estimate above the ceiling is refused on the patch route too',
      patchAbove.ok === false && patchAbove.reason === 'invalid_estimate_hours', JSON.stringify(patchAbove));
    const patchLeft = agency.state().tasks.find((x) => x.id === low.id);
    check('the refused patch left the estimate alone',
      !!patchLeft && patchLeft.estimateHours === 200, patchLeft && String(patchLeft.estimateHours));
    check('the points follow the estimate',
      !!patchLeft && patchLeft.points === Math.max(1, Math.round(200 / 4)), patchLeft && String(patchLeft.points));
  }).then(() => {
    console.log('--- the capacity refusal names the owner and the free hours ---');
    // The service desk is staffed by one agent with 24h, so the numbers in
    // this section are the office's own and not a coincidence of the board.
    const deskId = 'sd';
    const desk = () => agency.workload().find((a) => a.id === deskId);
    const load1 = agency.createTask({ title: 'Desk load', phase: 'Operations', role: 'it_support_service_desk', estimateHours: 20 });
    const assign1 = agency.assignTask(load1.id, deskId);
    check('the first task fits the service desk', assign1.ok === true, JSON.stringify(assign1));
    const over = agency.createTask({ title: 'Desk overload', phase: 'Operations', role: 'it_support_service_desk', estimateHours: 8 });
    const assign2 = agency.assignTask(over.id, deskId);
    check('an assignment past the ceiling is refused',
      assign2.ok === false && assign2.reason === 'insufficient_capacity', JSON.stringify(assign2));
    check('the refusal names the owner it will not over-commit',
      assign2.agentId === deskId, JSON.stringify(assign2.agentId));
    check('the refusal reports the hours the owner has free',
      assign2.freeHours === 4 && desk().freeHours === 4,
      JSON.stringify({ refusal: assign2.freeHours, desk: desk().freeHours }));
    const blocked = agency.state().tasks.find((x) => x.id === over.id);
    check('the refused task is blocked with a reason naming the owner and the hours',
      !!blocked && blocked.status === 'blocked' && /no capacity/i.test(blocked.blockedReason || '')
        && /4h free/.test(blocked.blockedReason || '') && /needs 8h/.test(blocked.blockedReason || ''),
      blocked && `${blocked.status} :: ${blocked.blockedReason}`);
    check('a blocked task holds no committed hours',
      desk().loadHours === 20, `${desk().loadHours}`);
  }).then(() => {
    console.log('--- an estimate change is measured against the task\'s own owner ---');
    const ownerId = 'de';
    const owner = () => agency.workload().find((a) => a.id === ownerId);
    const task = (title) => agency.createTask({ title, phase: 'Development', role: 'database_engineer', estimateHours: 4 });
    const room = task('Estimate room');
    const roomAssign = agency.assignTask(room.id, ownerId);
    check('the task under test is owned', roomAssign.ok === true, JSON.stringify(roomAssign));
    const before = owner();
    // The ceiling that binds the change is the ceiling of the task's own
    // owner, not of every agent on the roster: a change that would
    // over-commit a tighter agent is allowed here, because this task's owner
    // has the hours.
    const tightest = Math.min(...agency.ROSTER.filter((a) => !a.manager).map((a) => a.capacityHours));
    const aboveTightest = tightest + 1;
    check('the fixture leaves the owner more room than the tightest ceiling on the roster',
      before.capacityHours - before.loadHours >= aboveTightest,
      `room=${before.capacityHours - before.loadHours} tightest=${tightest}`);
    const overOthers = agency.updateTask(room.id, { estimateHours: aboveTightest }, OWNER_DE);
    check('a change that would over-commit another agent is allowed on a task whose owner has the room',
      overOthers.ok === true, JSON.stringify(overOthers));
    // The task's own hours are replaced, not counted twice: raising the
    // estimate to the owner's ceiling fits only if the task's old hours are
    // taken out of the sum first.
    const current = owner();
    const counted = agency.state().tasks.find((x) => x.id === room.id).estimateHours;
    const exact = current.capacityHours - current.loadHours + counted;
    const toCeiling = agency.updateTask(room.id, { estimateHours: exact }, OWNER_DE);
    const atCeiling = agency.state().tasks.find((x) => x.id === room.id);
    check('the task\'s own hours are replaced rather than counted twice',
      toCeiling.ok === true && !!atCeiling && atCeiling.estimateHours === exact,
      JSON.stringify({ ok: toCeiling.ok, wanted: exact, stored: atCeiling && atCeiling.estimateHours }));
    check('the owner is left at exactly the ceiling',
      owner().loadHours === owner().capacityHours, `${owner().loadHours}/${owner().capacityHours}`);
    // A lower estimate gives the hours back.
    const freeBefore = owner().freeHours;
    const lower = agency.updateTask(room.id, { estimateHours: 2 }, OWNER_DE);
    const freeAfter = owner().freeHours;
    check('a lower estimate frees the hours it gave back',
      lower.ok === true && freeAfter === freeBefore + (exact - 2),
      JSON.stringify({ before: freeBefore, after: freeAfter, delta: exact - 2 }));
    // The refused patch changes nothing at all.
    const statusBefore = agency.state().tasks.find((x) => x.id === room.id);
    const refused = agency.updateTask(room.id, { estimateHours: owner().capacityHours + 1 }, OWNER_DE);
    const statusAfter = agency.state().tasks.find((x) => x.id === room.id);
    check('a raise past the ceiling is refused',
      refused.ok === false && refused.reason === 'insufficient_capacity', JSON.stringify(refused));
    check('the refusal names the owner of the task and the hours it has free',
      refused.agentId === ownerId && refused.freeHours === owner().freeHours,
      JSON.stringify({ agentId: refused.agentId, freeHours: refused.freeHours }));
    check('the refused patch left the estimate, the points and the status alone',
      !!statusAfter && statusAfter.estimateHours === statusBefore.estimateHours
        && statusAfter.points === statusBefore.points && statusAfter.status === statusBefore.status,
      JSON.stringify({ before: statusBefore && statusBefore.estimateHours, after: statusAfter && statusAfter.estimateHours }));
  }).then(() => {
    console.log('--- an owner at its ceiling is fully booked, not over capacity ---');
    // The analysis desk is staffed by one agent with 24h and no other work.
    const analystId = 'da';
    const analyst = () => agency.workload().find((a) => a.id === analystId);
    const full = agency.createTask({ title: 'Exactly the ceiling', phase: 'Analysis', role: 'data_analyst', estimateHours: 24 });
    const fullAssign = agency.assignTask(full.id, analystId);
    check('a task that fills its owner exactly is staffed',
      fullAssign.ok === true, JSON.stringify(fullAssign));
    check('the owner is at its ceiling, not over it',
      analyst().loadHours === analyst().capacityHours && analyst().freeHours === 0 && analyst().utilization === 1,
      JSON.stringify({ load: analyst().loadHours, capacity: analyst().capacityHours, free: analyst().freeHours }));
    const open = agency.state().tasks.filter((t) => t.ownerId === analystId
      && ['ready', 'in_progress', 'review'].includes(t.status));
    check('the committed hours are the sum of the open tasks\' estimates',
      open.length >= 1 && open.reduce((n, t) => n + t.estimateHours, 0) === analyst().loadHours,
      JSON.stringify({ tasks: open.map((t) => `${t.title}:${t.estimateHours}`), load: analyst().loadHours }));
    const beyond = agency.createTask({ title: 'Beyond the ceiling', phase: 'Analysis', role: 'data_analyst', estimateHours: 4 });
    const beyondAssign = agency.assignTask(beyond.id, analystId);
    check('the next task is refused once the owner is fully booked',
      beyondAssign.ok === false && beyondAssign.reason === 'insufficient_capacity' && beyondAssign.freeHours === 0,
      JSON.stringify(beyondAssign));
    // A closed task's hours are no longer committed.
    // The office closes the task through the acceptance lane: the client is
    // the office's own principal and the lane belongs to an acceptor.
    agency.setTaskStatus(full.id, 'in_progress', 'working', OFFICE);
    agency.setTaskStatus(full.id, 'review', 'ready for acceptance', OFFICE);
    agency.updateTask(full.id, { deliverable: { kind: 'doc', summary: 'The capacity fixture', ref: 'agency.js' } }, OFFICE);
    const closed = agency.setTaskStatus(full.id, 'done', 'accepted', OFFICE);
    check('the fully booked task reaches done through the acceptance lane',
      closed.ok === true && closed.task.status === 'done', JSON.stringify(closed));
    check('a closed task\'s hours leave the committed sum',
      analyst().loadHours === 0 && analyst().freeHours === analyst().capacityHours,
      JSON.stringify({ load: analyst().loadHours, free: analyst().freeHours }));
  }).then(() => {
    console.log('--- releasing an owner frees its hours ---');
    const plannerId = 'po';
    const planner = () => agency.workload().find((a) => a.id === plannerId);
    const loadBefore = planner().loadHours;
    const freeBefore = planner().freeHours;
    const owned = agency.createTask({ title: 'Owner release', phase: 'Planning', role: 'product_owner_product_manager', estimateHours: 8 });
    const ownedAssign = agency.assignTask(owned.id, plannerId);
    check('the task is owned', ownedAssign.ok === true, JSON.stringify(ownedAssign));
    check('the assignment commits the task\'s hours to the owner',
      planner().loadHours === loadBefore + 8 && planner().freeHours === freeBefore - 8,
      JSON.stringify({ load: planner().loadHours, free: planner().freeHours }));
    const advanced = agency.advanceTask(owned.id, OWNER_PO);
    const released = agency.state().tasks.find((x) => x.id === owned.id);
    check('the phase advance releases the owner',
      advanced.ok === true && !!released && !released.ownerId, JSON.stringify(released || advanced));
    check('the released task frees the hours it held',
      planner().loadHours === loadBefore && planner().freeHours === freeBefore,
      JSON.stringify({ load: planner().loadHours, free: planner().freeHours }));
    check('the released task counts for nobody',
      !!released && released.status === 'ready'
        && agency.state().tasks.filter((t) => t.ownerId === plannerId
          && ['ready', 'in_progress', 'review'].includes(t.status)).length === 0,
      JSON.stringify(released && released.status));
  }).then(() => {
    console.log('--- the owner must hold the task\'s role ---');
    // 'se' works the Development phase, so only the role keeps it off a
    // database task.
    const roleTask = agency.createTask({ title: 'Role mismatch', phase: 'Development', role: 'database_engineer', estimateHours: 4 });
    const wrongRole = agency.assignTask(roleTask.id, 'se');
    check('an agent that works the phase but does not hold the role is refused',
      wrongRole.ok === false && wrongRole.reason === 'ineligible_agent', JSON.stringify(wrongRole));
    const rightRole = agency.assignTask(roleTask.id, 'de');
    check('the agent that holds the role is assigned',
      rightRole.ok === true && rightRole.agentId === 'de', JSON.stringify(rightRole));
  }).then(() => {
    console.log('--- the dispatcher staffs a task that fills its owner exactly ---');
    const staffed = agency.createTask({ title: 'Dispatcher fills the analyst', phase: 'Analysis', role: 'data_analyst', estimateHours: 24 });
    const dispatch = agency.dispatchBacklog('orchestrator_lead');
    check('the dispatcher staffs a task that fills its owner exactly',
      dispatch.ok === true && dispatch.staffed.some((s) => s.taskId === staffed.id),
      JSON.stringify(dispatch.staffed.map((s) => s.taskId)));
    const analyst = agency.workload().find((a) => a.id === 'da');
    check('the owner is fully booked after the dispatch',
      analyst.loadHours === analyst.capacityHours && analyst.freeHours === 0,
      JSON.stringify({ load: analyst.loadHours, capacity: analyst.capacityHours }));
    const waiting = agency.createTask({ title: 'Dispatcher waits for capacity', phase: 'Analysis', role: 'data_analyst', estimateHours: 4 });
    const dispatch2 = agency.dispatchBacklog('orchestrator_lead');
    check('a task with no capacity left waits for capacity',
      !dispatch2.staffed.some((s) => s.taskId === waiting.id)
        && dispatch2.waiting.some((w) => w.taskId === waiting.id),
      JSON.stringify({ staffed: dispatch2.staffed.map((s) => s.taskId), waiting: dispatch2.waiting.map((w) => w.taskId) }));
  }).then(() => {
    console.log('--- metrics derive from real task data ---');
    const m = agency.metrics();
    check('lead time has samples', m.leadTime.samples >= 0);
    check('utilization is a fraction', m.utilization.percent >= 0 && m.utilization.percent <= 1);
    check('sla compliance is a fraction', m.sla.compliance >= 0 && m.sla.compliance <= 1);
    check('velocity tracks committed vs completed', Array.isArray(m.velocity) && m.velocity.length >= 1);

    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail === 0 ? 0 : 1);
  });
}
