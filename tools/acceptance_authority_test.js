'use strict';
/**
 * The acceptance path names its own verifier (SEC-04, gap G-03).
 *
 * The office's own security review found two things in the acceptance path:
 * the criterion recorded who verified it in a field the caller supplied, and
 * the acceptance guard never read that field — so the same role could verify
 * a criterion and then accept it, which is the one thing the split of
 * acceptance into two acts exists to prevent.
 *
 * The rule now: the office records the caller it authenticated, never a name
 * in the request body; and the acceptor must differ from every role that
 * delivered the project and from the role that verified its criteria.
 *
 * Every case below is run twice — once at the acceptance edge and once at the
 * closing edge — because a rule that holds on one edge and not on the other is
 * not a rule. Every refusal carries its reason code, and every refusal is
 * checked for what it left alone: a refused acceptance moves nothing.
 *
 * The corpus is the board this harness builds itself, so a green run means
 * the rule fired on a violation the harness controls — not that it stayed
 * quiet on an empty board.
 *
 * Runs against an isolated state directory so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/acceptance-authority-test node tools/acceptance_authority_test.js
 */
const path = require('path');

const { prepareState } = require('./test-state');
prepareState('/tmp/acceptance-authority-test');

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

// The roles the acceptance path speaks about.
const PO = 'product_owner_product_manager';
const SE = 'software_engineer';
const QA = 'quality_assurance';
const ORCH = 'orchestrator_lead';

// The criterion is one falsifiable claim, and the evidence is its proof.
const CRIT = 'The acceptance path refuses a role that delivered or verified the work.';
const EVIDENCE = 'Evidence: the acceptance authority harness passes on the criteria it checks.';

/** The phase a role works in, so the task it carries sits in its own lane. */
function phaseFor(role) {
  const agent = agency.ROSTER.find((a) => a.matrixRole === role);
  return agent && agent.phases && agent.phases.length ? agent.phases[0] : 'Planning';
}

/** The caller a role speaks through: the office authenticates principals. */
function principal(role) {
  const agent = agency.ROSTER.find((a) => a.matrixRole === role);
  if (!agent) throw new Error(`the roster must staff ${role}`);
  return { id: agent.id, kind: 'agent', matrixRole: role, name: agent.name, scopes: ['board', 'approve'] };
}

const CALLER = {
  [PO]: principal(PO),
  [SE]: principal(SE),
  [QA]: principal(QA),
};

/**
 * A project in `delivering`, with the checklist its acceptance turns on.
 */
function project(name) {
  const p = agency.createProject({ name, goal: 'Prove the acceptance authority', budgetHours: 40 });
  if (!p || !p.id) throw new Error(`the project "${name}" must be created`);
  const triaged = agency.transitionProject(p.id, 'triaged', { actingRole: ORCH });
  if (!triaged.ok) throw new Error(`registered -> triaged: ${JSON.stringify(triaged.errors)}`);
  const checklist = agency.setAcceptanceCriteria(p.id, [{ id: 'c1', text: CRIT }]);
  if (!checklist.ok) throw new Error(`the checklist: ${JSON.stringify(checklist.errors)}`);
  const planning = agency.transitionProject(p.id, 'planning', { actingRole: ORCH });
  if (!planning.ok) throw new Error(`triaged -> planning: ${JSON.stringify(planning.errors)}`);
  const delivering = agency.transitionProject(p.id, 'delivering', { actingRole: ORCH });
  if (!delivering.ok) throw new Error(`planning -> delivering: ${JSON.stringify(delivering.errors)}`);
  return p;
}

/**
 * A delivered task: work that carries a deliverable and has been done.
 *
 * A task created directly in a gated phase carries that phase's gate, and the
 * acceptance lane does not close a task whose gate is unsigned (F-03) — so
 * the helper signs the gate off the way the work itself would be signed off.
 */
function delivered(projectId, title, role) {
  const agent = agency.ROSTER.find((a) => a.matrixRole === role);
  if (!agent) throw new Error(`the roster must staff ${role}`);
  const phase = phaseFor(role);
  const task = agency.createTask({
    title, projectId, phase, role, estimateHours: 4,
  });
  const gate = agency.GATES[phase] || null;
  if (gate) {
    const signed = agency.approveGate(task.id, gate.id, gate.approverRoles[0]);
    if (!signed.ok) throw new Error(`gate ${gate.id}: ${JSON.stringify(signed.errors)}`);
  }
  const assigned = agency.assignTask(task.id, agent.id, ORCH);
  if (!assigned.ok) throw new Error(`assign "${title}": ${JSON.stringify(assigned.errors)}`);
  agency.setTaskStatus(task.id, 'in_progress', null, agent.id);
  agency.setTaskStatus(task.id, 'review', null, agent.id);
  const deliverable = agency.updateTask(task.id, {
    deliverable: { kind: 'code', summary: `${title} was delivered`, ref: 'abc1234' },
  }, 'client');
  if (!deliverable.ok) throw new Error(`deliverable "${title}": ${JSON.stringify(deliverable.reason)}`);
  const done = agency.setTaskStatus(task.id, 'done', null, 'client');
  if (!done.ok) throw new Error(`done "${title}": ${JSON.stringify(done.reason)}`);
  return task;
}

/**
 * The cases. Each says who delivered the work, whose task the criterion
 * cites, who verified it, and who is trying to accept.
 */
const CASES = [
  {
    label: 'the role that delivered the work may not accept it',
    deliveries: [PO], evidenceRole: PO, verifier: QA, actor: PO,
    refused: 'self_acceptance',
  },
  {
    label: 'the role that verified the criteria may not accept them',
    deliveries: [SE], evidenceRole: SE, verifier: PO, actor: PO,
    refused: 'self_acceptance',
  },
  {
    label: 'a role outside the acceptor list may not accept at all',
    deliveries: [SE], evidenceRole: SE, verifier: QA, actor: SE,
    refused: 'acceptor_not_authorised',
  },
  {
    label: 'an acceptor that carried neither the delivery nor the verdict may accept',
    deliveries: [SE], evidenceRole: SE, verifier: QA, actor: PO,
    refused: null,
  },
  {
    label: 'a forged metBy cannot buy the acceptance the delivery took away',
    deliveries: [PO, SE], evidenceRole: SE, verifier: QA, actor: PO,
    refused: 'self_acceptance',
  },
  {
    label: 'a forged verifiedBy neither taints the record nor steals the acceptance',
    deliveries: [SE], evidenceRole: SE, verifier: QA, actor: PO,
    refused: null,
    forgeVerifiedBy: true,
  },
];

console.log('--- the acceptance path asks the caller, and the board ---');

for (const c of CASES) {
  for (const edge of ['acceptance', 'done']) {
    const p = project(`${c.label} (${edge})`);
    const tasks = {};
    for (const role of c.deliveries) {
      tasks[role] = delivered(p.id, `Deliver for ${c.label}`, role);
    }
    const evidence = tasks[c.evidenceRole];

    // The verifier is the caller the office authenticated. A body that names
    // the verifier is a body that forges the trail, so it is sent here to be
    // ignored.
    const opts = { metBy: [evidence.id], caller: CALLER[c.verifier] };
    if (c.forgeVerifiedBy) opts.verifiedBy = [CALLER[c.actor].id];
    const verified = agency.verifyCriterion(p.id, 'c1', true, EVIDENCE, opts);
    check(`${c.label} (${edge}): the criterion is verified`,
      verified.ok === true, JSON.stringify(verified.errors));
    check(`${c.label} (${edge}): the criterion records the caller, not the body`,
      !!verified.criterion && verified.criterion.verifiedRole === c.verifier &&
        Array.isArray(verified.criterion.verifiedBy) &&
        verified.criterion.verifiedBy.length === 1 &&
        verified.criterion.verifiedBy[0] === CALLER[c.verifier].id,
      JSON.stringify(verified.criterion && {
        role: verified.criterion.verifiedRole,
        by: verified.criterion.verifiedBy,
      }));

    if (edge === 'acceptance') {
      const verdict = agency.transitionProject(p.id, 'acceptance', { actingRole: c.actor });
      if (c.refused) {
        checkRefused(`${c.label} (${edge}): ${c.actor} may not accept`, verdict, c.refused);
        check(`${c.label} (${edge}): the refused acceptance left the project in delivering`,
          agency.projectDetail(p.id).project.status === 'delivering',
          agency.projectDetail(p.id).project.status);
      } else {
        check(`${c.label} (${edge}): ${c.actor} may accept`,
          verdict.ok === true, JSON.stringify(verdict.errors));
        check(`${c.label} (${edge}): the project is in acceptance`,
          agency.projectDetail(p.id).project.status === 'acceptance',
          agency.projectDetail(p.id).project.status);
      }
    } else {
      // The closing edge: the project is in acceptance first, under an
      // acceptor that is entitled to it, and then the actor under test tries
      // to close it.
      const intoAcceptance = agency.transitionProject(p.id, 'acceptance', { actingRole: 'client' });
      check(`${c.label} (${edge}): the client may take the project into acceptance`,
        intoAcceptance.ok === true, JSON.stringify(intoAcceptance.errors));
      const verdict = agency.transitionProject(p.id, 'done', { actingRole: c.actor });
      if (c.refused) {
        checkRefused(`${c.label} (${edge}): ${c.actor} may not close`, verdict, c.refused);
        check(`${c.label} (${edge}): the refused closing left the project in acceptance`,
          agency.projectDetail(p.id).project.status === 'acceptance',
          agency.projectDetail(p.id).project.status);
      } else {
        check(`${c.label} (${edge}): ${c.actor} may close`,
          verdict.ok === true, JSON.stringify(verdict.errors));
        check(`${c.label} (${edge}): the project is done`,
          agency.projectDetail(p.id).project.status === 'done',
          agency.projectDetail(p.id).project.status);
      }
    }
  }
}

console.log('--- a verdict with no caller behind it is not a verdict ---');
{
  const p = project('No caller (acceptance)');
  const task = delivered(p.id, 'Deliver for the caller rule', SE);
  const noCaller = agency.verifyCriterion(p.id, 'c1', true, EVIDENCE, { metBy: [task.id] });
  checkRefused('a criterion cannot be verified without a caller', noCaller, 'caller_required');
  const after = agency.projectDetail(p.id).project.acceptanceCriteria[0];
  check('the refused verification left the criterion unmet',
    after && after.met === false && after.verifiedRole === null, JSON.stringify(after));
  check('the refused verification left the project in delivering',
    agency.projectDetail(p.id).project.status === 'delivering',
    agency.projectDetail(p.id).project.status);
}

console.log('--- the acceptance guard reads the board, not the request ---');
{
  // The guard is board-derived: it reads the roles that carried this
  // project's deliveries, so a caller cannot talk its way past it.
  const p = project('The guard reads the board');
  const task = delivered(p.id, 'Deliver for the board rule', PO);
  const verified = agency.verifyCriterion(p.id, 'c1', true, EVIDENCE, {
    metBy: [task.id], caller: CALLER[QA],
  });
  check('the criterion is verified', verified.ok === true, JSON.stringify(verified.errors));
  const verdict = agency.transitionProject(p.id, 'acceptance', { actingRole: PO });
  checkRefused('the delivering role is refused whatever the criterion cites', verdict, 'self_acceptance');
  check('the refusal says why',
    Array.isArray(verdict.errors) && verdict.errors.length > 0 &&
      verdict.errors.join(' ').includes(PO), JSON.stringify(verdict.errors));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
