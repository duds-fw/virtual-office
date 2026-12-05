'use strict';
/**
 * The acceptance checklist is written by the roles that may accept (SEC-05,
 * gap G-23).
 *
 * The office's own security review found that the route which writes a
 * project's acceptance checklist had no scope or role check: any authenticated
 * principal could replace the checklist the contract acceptance is judged
 * against (P2). The default path was the worse one — a replacement resets
 * `met`, `metBy` and `evidence`, so it silently wiped criteria that had
 * already been verified.
 *
 * The rule now: the checklist is written by the roles that may accept the
 * project — the Product Owner and the client — and the authority comes from
 * the caller the office authenticated, never from a name in the request body.
 * When the caller says nothing about merging, the write merges if the project
 * already carries a criterion the office has verified, and replaces
 * otherwise.
 *
 * Every refusal is checked for what it left alone: a refused write touches
 * nothing.
 *
 * The corpus holds a violation, so a green run means something: the same
 * unauthorised write is shown to SUCCEED when it goes straight to the
 * internal write, so the guard is what stops it.
 *
 * Runs against an isolated state directory so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/criteria-authority-test node tools/criteria_authority_test.js
 */
const fs = require('fs');
const path = require('path');

const { prepareState } = require('./test-state');
prepareState('/tmp/criteria-authority-test');

const ROOT = path.join(__dirname, '..');
const agency = require(path.join(ROOT, 'agency.js'));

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

// The roles the checklist write speaks about. The client is not a roster
// entry: it is the principal the office authenticates as the owner, and it
// carries the `client` matrix role.
const PO = 'product_owner_product_manager';
const CLIENT = 'client';
const QA = 'quality_assurance';
const SE = 'software_engineer';

/** The criterion is one falsifiable claim, and the evidence is its proof. */
const CRIT_A = 'The acceptance checklist write refuses a role that may not accept the project.';
const CRIT_B = 'The merged checklist keeps the verified criterion and its evidence record.';
const CRIT_C = 'The replaced checklist drops the verified criterion and its evidence record.';
const EVIDENCE = 'Evidence: the criteria authority harness passes on the criteria it checks.';

/** The caller a role speaks through: the office authenticates principals. */
function principal(role) {
  const agent = agency.ROSTER.find((a) => a.matrixRole === role);
  if (!agent) throw new Error(`the roster must staff ${role}`);
  return { id: agent.id, kind: 'agent', matrixRole: role, name: agent.name, scopes: ['board', 'approve'] };
}

/** The client, as the office resolves it: the owner, with the client role. */
const CLIENT_CALLER = { id: 'owner', kind: 'owner', matrixRole: CLIENT, name: 'Owner', scopes: ['board', 'approve'] };

/** A project, with the checklist the write is tested against. */
function project(name, criteria) {
  const p = agency.createProject({ name, goal: 'Prove the criteria write authority', budgetHours: 40 });
  if (!p || !p.id) throw new Error(`the project "${name}" must be created`);
  const set = agency.setAcceptanceCriteria(p.id, criteria || [{ id: 'c1', text: CRIT_A }]);
  if (!set.ok) throw new Error(`the checklist: ${JSON.stringify(set.errors)}`);
  return p;
}

/** The checklist as it stands, so a refusal can be shown to have changed nothing. */
function checklistOf(projectId) {
  return JSON.stringify(agency.projectDetail(projectId).project.acceptanceCriteria);
}

/** The criterion the office has already checked. */
function criterionOf(projectId, id) {
  const list = agency.projectDetail(projectId).project.acceptanceCriteria || [];
  return list.find((c) => c.id === id) || null;
}

console.log('--- a role that may not accept may not write the checklist ---');
for (const role of [QA, SE]) {
  const p = project(`Unauthorised writer (${role})`);
  const before = checklistOf(p.id);
  const refused = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_C }], {
    caller: principal(role),
  });
  checkRefused(`${role} is refused the checklist write`, refused, 'acceptor_not_authorised');
  check(`${role}'s refused write left the checklist alone`, checklistOf(p.id) === before,
    checklistOf(p.id));
}

console.log('--- a write with no caller behind it is not a write ---');
{
  const p = project('No caller');
  const before = checklistOf(p.id);
  const refused = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_C }], {});
  checkRefused('the checklist cannot be written without a caller', refused, 'caller_required');
  check('the refused write left the checklist alone', checklistOf(p.id) === before,
    checklistOf(p.id));
}

console.log('--- the roles that may accept may write ---');
for (const [label, caller] of [['the Product Owner', principal(PO)], ['the client', CLIENT_CALLER]]) {
  const p = project(`Authorised writer (${label})`);
  const written = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_B }], { caller });
  check(`${label} may write the checklist`, written.ok === true, JSON.stringify(written.errors));
  const list = agency.projectDetail(p.id).project.acceptanceCriteria || [];
  check(`${label}'s write is on the project`,
    list.some((c) => c.id === 'c2'), JSON.stringify(list));
}

console.log('--- the merge default keeps a criterion the office has verified ---');
{
  const p = project('Default merge');
  const verified = agency.verifyCriterion(p.id, 'c1', true, EVIDENCE, { caller: principal(QA) });
  check('the criterion is verified', verified.ok === true, JSON.stringify(verified.errors));
  const was = criterionOf(p.id, 'c1');
  check('the verified criterion carries a verdict, a moment and a verifier',
    was && was.met === true && typeof was.verifiedAt === 'number' && was.verifiedAt > 0 &&
      Array.isArray(was.verifiedBy) && was.verifiedBy.length === 1,
    JSON.stringify(was));

  const written = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_B }], {
    caller: principal(PO),
  });
  check('the write that says nothing about merging succeeds', written.ok === true,
    JSON.stringify(written.errors));
  const list = agency.projectDetail(p.id).project.acceptanceCriteria || [];
  check('the merge added the new criterion', list.length === 2 && list.some((c) => c.id === 'c2'),
    JSON.stringify(list));
  const now = criterionOf(p.id, 'c1');
  check('the merge kept the verdict', now && now.met === true, JSON.stringify(now));
  check('the merge kept the moment the verdict was reached',
    now && now.verifiedAt === was.verifiedAt, JSON.stringify(now && now.verifiedAt));
  check('the merge kept the verifier',
    now && JSON.stringify(now.verifiedBy) === JSON.stringify(was.verifiedBy),
    JSON.stringify(now && now.verifiedBy));
  check('the merge kept the evidence',
    now && now.evidence === EVIDENCE, JSON.stringify(now && now.evidence));
}

console.log('--- with nothing verified, the same write replaces ---');
{
  const p = project('Default replace');
  const written = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_C }], {
    caller: principal(PO),
  });
  check('the write succeeds', written.ok === true, JSON.stringify(written.errors));
  const list = agency.projectDetail(p.id).project.acceptanceCriteria || [];
  check('the replacement dropped the old criterion',
    list.length === 1 && list[0].id === 'c2', JSON.stringify(list));
}

console.log('--- the caller decides, and the default does not override it ---');
{
  const p = project('Explicit replace');
  agency.verifyCriterion(p.id, 'c1', true, EVIDENCE, { caller: principal(QA) });
  const written = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_C }], {
    caller: principal(PO), merge: false,
  });
  check('the write that asks for a replacement succeeds', written.ok === true,
    JSON.stringify(written.errors));
  const list = agency.projectDetail(p.id).project.acceptanceCriteria || [];
  check('the replacement dropped the verified criterion',
    list.length === 1 && list[0].id === 'c2', JSON.stringify(list));

  const q = project('Explicit merge');
  agency.verifyCriterion(q.id, 'c1', true, EVIDENCE, { caller: principal(QA) });
  const merged = agency.writeAcceptanceCriteria(q.id, [{ id: 'c2', text: CRIT_B }], {
    caller: principal(PO), merge: true,
  });
  check('the write that asks for a merge succeeds', merged.ok === true,
    JSON.stringify(merged.errors));
  const mergedList = agency.projectDetail(q.id).project.acceptanceCriteria || [];
  check('the merge kept both criteria', mergedList.length === 2, JSON.stringify(mergedList));
  check('the merge kept the verdict on the verified criterion',
    mergedList.find((c) => c.id === 'c1').met === true, JSON.stringify(mergedList));
}

console.log('--- a merge flag that is not a boolean is refused, not ignored ---');
{
  const p = project('A merge flag the office does not understand');
  agency.verifyCriterion(p.id, 'c1', true, EVIDENCE, { caller: principal(QA) });
  const before = checklistOf(p.id);
  for (const [label, merge] of [['a string', 'true'], ['a number', 1]]) {
    const refused = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_C }], {
      caller: principal(PO), merge,
    });
    checkRefused(`a merge flag of ${label} is refused`, refused, 'invalid_request');
    check(`the refused write (${label}) left the checklist alone`, checklistOf(p.id) === before,
      checklistOf(p.id));
  }
  // The default is unchanged: a body that says nothing still merges over a
  // verified criterion and replaces otherwise.
  const absent = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_B }], {
    caller: principal(PO),
  });
  check('the write that says nothing about merging still succeeds', absent.ok === true,
    JSON.stringify(absent.errors));
  const merged = agency.projectDetail(p.id).project.acceptanceCriteria || [];
  check('the default still merged over the verified criterion',
    merged.length === 2 && merged.find((c) => c.id === 'c1').met === true, JSON.stringify(merged));
}

console.log('--- the authority is checked before the merge flag (P8 first) ---');
{
  const p = project('A merge flag from a role that may not accept');
  const before = checklistOf(p.id);
  const refused = agency.writeAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_C }], {
    caller: principal(QA), merge: 'true',
  });
  checkRefused('the role that may not accept is told it may not accept', refused,
    'acceptor_not_authorised');
  check('the refused write left the checklist alone', checklistOf(p.id) === before,
    checklistOf(p.id));
}

console.log('--- the corpus holds a violation, so a green run means something ---');
{
  // The same write the guard refuses, taken straight to the internal write.
  // If this succeeds, the guard is what stops it, and a green run over the
  // refused cases above is the rule firing rather than the rule staying quiet.
  const p = project('The violation');
  const before = checklistOf(p.id);
  const direct = agency.setAcceptanceCriteria(p.id, [{ id: 'c2', text: CRIT_C }]);
  check('the internal write accepts the write with no caller at all',
    direct.ok === true, JSON.stringify(direct.errors));
  check('the internal write did change the checklist', checklistOf(p.id) !== before,
    checklistOf(p.id));

  const refused = agency.writeAcceptanceCriteria(p.id, [{ id: 'c3', text: CRIT_B }], {
    caller: principal(QA),
  });
  checkRefused('the same write is refused through the authorised path', refused,
    'acceptor_not_authorised');
  check('the refused write left the checklist alone',
    !JSON.stringify(agency.projectDetail(p.id).project.acceptanceCriteria).includes('c3'));
}

console.log('--- every route that writes the checklist goes through the entry point ---');
{
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  const calls = (serverSrc.match(/agency\.writeAcceptanceCriteria\(/g) || []).length;
  check('the three checklist routes call the authorised write path', calls === 3,
    `${calls} calls`);
  const direct = (serverSrc.match(/agency\.setAcceptanceCriteria\(|agency\.mergeAcceptanceCriteria\(/g) || []).length;
  check('no route writes the checklist behind the authorised path', direct === 0,
    `${direct} direct calls`);
}

console.log('--- one code means one thing: the status an authority refusal carries ---');
{
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  const failSrc = (serverSrc.match(/function failResult\(result, fallbackStatus\) \{[\s\S]*?\n {6}\}/) || [''])[0];
  check('an authority refusal is answered with 403', /acceptor_not_authorised/.test(failSrc) && /\b403\b/.test(failSrc),
    failSrc);
  check('no other code is remapped to 403', (failSrc.match(/403/g) || []).length === 1, failSrc);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
