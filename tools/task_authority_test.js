'use strict';
/**
 * The task write path consults its caller (SEC-01, SEC-02, SEC-03, SEC-09,
 * SEC-13 — the High findings of the office's own security review).
 *
 * Every action below is exercised twice: once by a principal that is entitled
 * to it and once by a principal that is not, and every refusal is checked for
 * its reason code. A check that cannot fail is not a check: the corpus here is
 * the board this harness builds itself, and both halves of every action have
 * to hold — the office's own principals may write, a stranger may not, and a
 * refused write changes nothing.
 *
 * Runs against an isolated state directory so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/task-authority-test node tools/task_authority_test.js
 */
const path = require('path');

const { prepareState } = require('./test-state');
prepareState('/tmp/task-authority-test');

const agency = require(path.join(__dirname, '..', 'agency.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/**
 * A refusal is a refusal only if it says why. The reason code is part of the
 * rule, so a refusal without it is not a pass.
 */
function checkRefused(label, res, reason) {
  check(label,
    !!res && res.ok === false && res.reason === reason && Array.isArray(res.errors) && res.errors.length > 0,
    JSON.stringify(res));
}

// The principals the rule speaks about:
//  - OFFICE is the client — the office's own credential, which drives the
//    office's own board, so it may write the board wherever it pleases.
//  - CONTROL is the Orchestrator, which holds `control`.
//  - OWNER is the agent that executes the work under test.
//  - ROLE carries the task's role without owning this task.
//  - STRANGER is a roster role that carries neither: it is the principal the
//    review's findings are about.
const OFFICE = { id:'owner', kind:'owner', matrixRole:'client', name:'Owner', scopes:['board','client'] };
const CONTROL = { id:'orch', kind:'agent', matrixRole:'orchestrator_lead', name:'Orchestrator', scopes:['board','control'] };
const OWNER = { id:'de', kind:'agent', matrixRole:'database_engineer', name:'Database Eng', scopes:['board'] };
const ROLE = { id:'de2', kind:'agent', matrixRole:'database_engineer', name:'Database Eng', scopes:['board'] };
const NEXT_ROLE = { id:'qa', kind:'agent', matrixRole:'quality_assurance', name:'QA', scopes:['board'] };
const STRANGER = { id:'ux', kind:'agent', matrixRole:'ui_ux_designer', name:'UI/UX', scopes:['board'] };

/** A task of the role under test, owned by the agent that executes it. */
function ownedTask(title, hours = 4) {
  const t = agency.createTask({ title, phase: 'Development', role: 'database_engineer', estimateHours: hours });
  const assigned = agency.assignTask(t.id, 'de');
  check(`the task "${title}" is owned`, assigned.ok === true, JSON.stringify(assigned));
  return t;
}

console.log('--- the patch path asks the caller (SEC-13) ---');
{
  const t = ownedTask('Authority patch');
  const refused = agency.updateTask(t.id, { title: 'Renamed by a stranger' }, STRANGER);
  checkRefused('a role that does not own the task may not edit it', refused, 'not_authorised');
  const after = agency.state().tasks.find((x) => x.id === t.id);
  check('the refused patch left the title alone',
    !!after && after.title === 'Authority patch', after && after.title);

  const byOwner = agency.updateTask(t.id, { title: 'Renamed by its owner' }, OWNER);
  check("the task's own owner may edit it", byOwner.ok === true, JSON.stringify(byOwner));
  const byRole = agency.updateTask(t.id, { title: 'Renamed by the role' }, ROLE);
  check('the role that carries the task may edit it', byRole.ok === true, JSON.stringify(byRole));
  const byOffice = agency.updateTask(t.id, { title: 'Renamed by the office' }, OFFICE);
  check('the office may edit any task on the board', byOffice.ok === true, JSON.stringify(byOffice));
  const renamed = agency.state().tasks.find((x) => x.id === t.id);
  check('the entitled writes landed',
    !!renamed && renamed.title === 'Renamed by the office', renamed && renamed.title);
}

console.log('--- the advance path asks the caller (SEC-02) ---');
{
  const t = ownedTask('Authority advance');
  const refused = agency.advanceTask(t.id, STRANGER);
  checkRefused('a role that does not own the task may not advance it', refused, 'not_the_executor');
  const after = agency.state().tasks.find((x) => x.id === t.id);
  check('the refused advance left the phase alone',
    !!after && after.phase === 'Development', after && after.phase);

  const byOwner = agency.advanceTask(t.id, OWNER);
  check("the task's own owner may advance it",
    byOwner.ok === true && byOwner.phase === 'Review', JSON.stringify(byOwner));

  const next = ownedTask('Authority advance by the next role');
  const byNextRole = agency.advanceTask(next.id, NEXT_ROLE);
  check('the role the task moves into may advance it', byNextRole.ok === true, JSON.stringify(byNextRole));

  const byOffice = agency.advanceTask(ownedTask('Authority advance by the office').id, OFFICE);
  check('the office may advance any task on the board', byOffice.ok === true, JSON.stringify(byOffice));
}

console.log('--- the status path asks the caller (SEC-03) ---');
{
  const t = ownedTask('Authority status');
  const refusedWork = agency.setTaskStatus(t.id, 'in_progress', 'working', STRANGER);
  checkRefused('a role that does not own the task may not write a work status',
    refusedWork, 'not_the_executor');
  const refusedOffice = agency.setTaskStatus(t.id, 'blocked', 'waiting', STRANGER);
  checkRefused('a role that does not own the task may not write an office status',
    refusedOffice, 'not_authorised');
  const after = agency.state().tasks.find((x) => x.id === t.id);
  check('the refused status writes left the status alone',
    !!after && after.status === 'ready', after && after.status);

  const byOwner = agency.setTaskStatus(t.id, 'in_progress', 'working', OWNER);
  check("the task's own owner may write the work status", byOwner.ok === true, JSON.stringify(byOwner));
  const byOffice = agency.setTaskStatus(t.id, 'blocked', 'waiting for a decision', OFFICE);
  check('the office may write the office status', byOffice.ok === true, JSON.stringify(byOffice));
}

console.log('--- the cancel path asks the caller (SEC-01) ---');
{
  const t = ownedTask('Authority cancel');
  const refused = agency.cancelTask(t.id, STRANGER);
  checkRefused('a role that does not own the task may not cancel it', refused, 'not_authorised');
  const still = agency.state().tasks.find((x) => x.id === t.id);
  check('the refused cancel left the task on the board', !!still, String(still && still.id));

  const byOffice = agency.cancelTask(t.id, CONTROL);
  check('the office may cancel a task', byOffice.ok === true, JSON.stringify(byOffice));
  const gone = agency.state().tasks.find((x) => x.id === t.id);
  check('the cancelled task is off the board', !gone);
  const line = agency.state().activity.find((a) => /cancelled "Authority cancel"/.test(a.text || ''));
  check('the record names the caller that cancelled the task',
    !!line && /by orch/.test(line.text || ''), line && line.text);
}

console.log('--- a string caller is a real principal or nothing (SEC-09) ---');
{
  const t = ownedTask('Authority string caller');
  const unknown = agency.approveGate(t.id, 'design_approval', 'not_a_principal');
  check('a name that is nobody may not approve a gate',
    unknown.ok === false && unknown.reason === 'role_not_approver', JSON.stringify(unknown));

  const gateTask = agency.createTask({ title: 'Authority gate', phase: 'Design', role: 'ui_ux_designer', estimateHours: 4 });
  const byRoleName = agency.approveGate(gateTask.id, 'design_approval', 'ui_ux_designer');
  check("a name that is a roster role approves with that role's own scopes",
    byRoleName.ok === true, JSON.stringify(byRoleName));
  const byClient = agency.approveGate(gateTask.id, 'design_approval', 'client');
  check('the client may not approve a gate',
    byClient.ok === false && byClient.reason === 'role_not_approver', JSON.stringify(byClient));

  const byRosterId = agency.updateTask(t.id, { title: 'Renamed through a roster id' }, 'de');
  check('a roster id names the agent that owns the work', byRosterId.ok === true, JSON.stringify(byRosterId));
  const byUnknownName = agency.updateTask(t.id, { title: 'Renamed through a name of nobody' }, 'not_a_principal');
  checkRefused('a name of nobody may not write', byUnknownName, 'not_authorised');
  const titled = agency.state().tasks.find((x) => x.id === t.id);
  check('the refused write through a name of nobody changed nothing',
    !!titled && titled.title === 'Renamed through a roster id', titled && titled.title);
}

console.log('--- the rule fires (a check that cannot fail is not a check) ---');
{
  // Every action above was asked twice: once by a principal that may write
  // and once by one that may not. A rule that never fired would leave the
  // refusals green without a reason, so the reason codes are asserted
  // individually above. This last block reads that back: the board carries
  // the entitled work, and the refusals named the rule.
  const t = ownedTask('Authority proof');
  const refused = agency.updateTask(t.id, { title: 'Never renamed' }, STRANGER);
  const stored = agency.state().tasks.find((x) => x.id === t.id);
  check('a refused write is refused with the rule it broke',
    refused.ok === false && refused.reason === 'not_authorised'
      && !!stored && stored.title === 'Authority proof', JSON.stringify(refused));
  const entitled = agency.updateTask(t.id, { title: 'Renamed by the owner' }, OWNER);
  check('the same write by the owner lands',
    entitled.ok === true
      && agency.state().tasks.find((x) => x.id === t.id).title === 'Renamed by the owner',
    JSON.stringify(entitled));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
