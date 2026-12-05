'use strict';
/**
 * Verifies the phase→role rules of decision D5.
 *
 * D5 replaced the roster-order derivation with an explicit phase→role table:
 *   - a task created without a role gets the role the phase expects;
 *   - a task keeps its role while that role can serve the phase
 *     (database_engineer across Design → Development);
 *   - a task whose role cannot serve the target phase is re-derived;
 *   - a role no agent can ever hold (a manager's role) is re-derived, and the
 *     task becomes staffable again.
 *
 * The last case is the defect the decision describes: `createTask` used to
 * derive the role from roster order, so every task without an explicit role
 * became `orchestrator_lead` — a manager, with no subagent, which no agent
 * could ever be assigned. Such tasks sat in the backlog forever.
 *
 * Runs against an isolated state directory so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/agency-phase-role-test node tools/phase_role_test.js
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const { prepareState, useStateDir } = require('./test-state');
// The tick's environment names a state directory of its own, and the harness
// destroys the directory it is given. It names its own first.
useStateDir('/tmp/agency-phase-role-test');
const STATE = prepareState('/tmp/agency-phase-role-test');

const agency = require(path.join(ROOT, 'agency.js'));
const CALLER = { id: 'test', kind: 'agent', matrixRole: 'software_engineer', name: 'test', scopes: ['board', 'approve'] };
// The write path consults its caller: a task advances into the role that is
// about to work it, so the advance below is made by that role.
const UX_CALLER = { id: 'ux', kind: 'agent', matrixRole: 'ui_ux_designer', name: 'ux', scopes: ['board'] };
const DE_CALLER = { id: 'de', kind: 'agent', matrixRole: 'database_engineer', name: 'de', scopes: ['board'] };

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

console.log('--- the phase→role table (D5) ---');
{
  const expected = {
    Planning: 'product_owner_product_manager',
    Analysis: 'business_enablement',
    Design: 'ui_ux_designer',
    Development: 'software_engineer',
    Review: 'quality_assurance',
    Deployment: 'devops_sre',
    Operations: 'it_support_service_desk',
  };
  for (const [phase, role] of Object.entries(expected)) {
    check(`table names a role for ${phase}`, agency.PHASE_ROLE[phase] === role,
      `${agency.PHASE_ROLE[phase]} != ${role}`);
    check(`the default role for ${phase} is the table's role`,
      agency.defaultRoleForPhase(phase) === role, agency.defaultRoleForPhase(phase));
    check(`the default role for ${phase} is staffable`,
      agency.roleStaffable(agency.defaultRoleForPhase(phase)));
  }
}

console.log('--- a manager role is never the default ---');
{
  for (const phase of agency.PHASES) {
    const role = agency.defaultRoleForPhase(phase);
    const agent = agency.ROSTER.find((a) => a.matrixRole === role);
    check(`${phase} does not default to a manager`, !!agent && !agent.manager, role);
    check(`${phase} does not default to a role without a subagent`, !!agent && !!agent.subagent, role);
  }
  check('a manager role is not staffable', agency.roleStaffable('orchestrator_lead') === false);
  check('the dispatcher role is not staffable either', agency.roleStaffable('hermes_dispatcher') === false);
}

console.log('--- a task created without a role ---');
{
  const t = agency.createTask({ title: 'No role', phase: 'Planning', estimateHours: 4 });
  check('a task without a role gets the table role',
    t && t.role === 'product_owner_product_manager', JSON.stringify(t));
  const d = agency.createTask({ title: 'No role, development', phase: 'Development', estimateHours: 4 });
  check('a development task without a role is staffable',
    d && d.role === 'software_engineer', JSON.stringify(d));
}

console.log('--- the role survives a phase change it can serve ---');
{
  const t = agency.createTask({ title: 'Keeps its role', phase: 'Design', role: 'database_engineer', estimateHours: 4 });
  check('the design task carries the database engineer', t && t.role === 'database_engineer', JSON.stringify(t));
  // Entering Development needs the design gate signed off.
  const gate = agency.approveGate(t.id, 'design_approval', { id: 'ux', kind: 'agent', matrixRole: 'ui_ux_designer', name: 'ux', scopes: ['approve'] });
  check('the design gate is signed', gate.ok === true, JSON.stringify(gate));
  const adv = agency.advanceTask(t.id, DE_CALLER);
  check('the task advances to Development', adv.ok === true && adv.phase === 'Development', JSON.stringify(adv));
  check('the database engineer keeps the task',
    adv.task && adv.task.role === 'database_engineer', JSON.stringify(adv.task || adv));
}

console.log('--- a role that cannot serve the phase is re-derived ---');
{
  const t = agency.createTask({ title: 'Re-derived', phase: 'Analysis', role: 'business_enablement', estimateHours: 4 });
  const adv = agency.advanceTask(t.id, UX_CALLER);
  check('the task advances to Design', adv.ok === true && adv.phase === 'Design', JSON.stringify(adv));
  check('the role is re-derived from the table',
    adv.task && adv.task.role === 'ui_ux_designer', JSON.stringify(adv.task || adv));
}

console.log('--- a phase change re-derives the role and releases the owner ---');
{
  const t = agency.createTask({ title: 'Owner released', phase: 'Design', role: 'ui_ux_designer', estimateHours: 4 });
  const a = agency.assignTask(t.id, 'ux');
  check('the designer is assigned', a.ok === true && a.agentId === 'ux', JSON.stringify(a));
  const gate = agency.approveGate(t.id, 'design_approval', { id: 'ux', kind: 'agent', matrixRole: 'ui_ux_designer', name: 'ux', scopes: ['approve'] });
  check('the design gate is signed', gate.ok === true, JSON.stringify(gate));
  const patch = agency.updateTask(t.id, { phase: 'Development' }, UX_CALLER);
  check('the phase change is accepted', patch.ok === true, JSON.stringify(patch));
  check('the role is re-derived for the new phase',
    patch.task && patch.task.role === 'software_engineer', JSON.stringify(patch.task || patch));
  check('the owner is released', patch.task && !patch.task.ownerId, JSON.stringify(patch.task || patch));
  check('the task returns to the backlog', patch.task && patch.task.status === 'backlog', JSON.stringify(patch.task || patch));
  const staff = agency.dispatchBacklog('orchestrator_lead');
  check('the dispatcher staffs the re-derived task',
    staff.staffed.some((s) => s.taskId === t.id), JSON.stringify(staff));
}

console.log('--- migration repairs the roles the old derivation wrote ---');
{
  // A separate state directory with a hand-written state file: the migration
  // runs when a process loads a state file for the first time, so it has to be
  // a fresh process reading a file it did not write.
  const dir = path.join(STATE, 'migrate');
  fs.mkdirSync(dir, { recursive: true });
  const now = Date.now();
  fs.writeFileSync(path.join(dir, 'agency.json'), JSON.stringify({
    projects: [],
    sprints: [],
    escalations: [],
    decisions: [],
    standups: [],
    activity: [],
    createdAt: now,
    tasks: [
      {
        id: 'task_mig_dev', title: 'Misattributed', projectId: 'p', phase: 'Development',
        role: 'hermes_dispatcher', status: 'ready', ownerId: 'hermes',
        estimateHours: 4, points: 1, createdAt: now, startedAt: now, gates: {},
      },
      {
        id: 'task_mig_done', title: 'Closed work', projectId: 'p', phase: 'Planning',
        role: 'orchestrator_lead', status: 'done', ownerId: null,
        estimateHours: 4, points: 1, createdAt: now, completedAt: now, gates: {},
      },
      {
        id: 'task_mig_ok', title: 'Correctly attributed', projectId: 'p', phase: 'Planning',
        role: 'product_owner_product_manager', status: 'ready', ownerId: 'po',
        estimateHours: 4, points: 1, createdAt: now, startedAt: now, gates: {},
      },
    ],
  }, null, 2));

  execFileSync(process.execPath, ['-e', "require('./agency.js').load();"], {
    cwd: ROOT,
    env: { ...process.env, AGENCY_STATE_DIR: dir },
    stdio: 'pipe',
  });
  const after = JSON.parse(fs.readFileSync(path.join(dir, 'agency.json'), 'utf8'));
  const byId = {};
  for (const t of after.tasks) byId[t.id] = t;
  check('a task carrying a manager role is re-derived',
    byId.task_mig_dev && byId.task_mig_dev.role === 'software_engineer',
    JSON.stringify(byId.task_mig_dev || null));
  check('the owner that cannot carry the new role is released',
    byId.task_mig_dev && !byId.task_mig_dev.ownerId, JSON.stringify(byId.task_mig_dev || null));
  check('the task returns to the backlog',
    byId.task_mig_dev && byId.task_mig_dev.status === 'backlog', JSON.stringify(byId.task_mig_dev || null));
  check('closed work keeps the role it was delivered under',
    byId.task_mig_done && byId.task_mig_done.role === 'orchestrator_lead', JSON.stringify(byId.task_mig_done || null));
  check('a correctly attributed task is left alone',
    byId.task_mig_ok && byId.task_mig_ok.role === 'product_owner_product_manager' && byId.task_mig_ok.ownerId === 'po',
    JSON.stringify(byId.task_mig_ok || null));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
