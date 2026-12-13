'use strict';
/**
 * Proves the two agency API trust boundaries this tick closed.
 *
 * SEC-06 — a triage writes nothing when the triage is refused:
 *   1. a triage the office accepts writes the checklist, the metadata and the
 *      stage together
 *   2. a triage the stage machine refuses leaves the goal, the budget, the due
 *      date, the name, the checklist and the stage exactly as they were
 *   3. the same holds on disk, not only in the process that answered
 *   4. a checklist the office refuses leaves the project untouched as well
 *
 * SEC-08 — a decision is attributed to the office, never to the request:
 *   5. a decision raised by an authenticated caller carries that caller's
 *      identity and ignores the name in the body
 *   6. a decision raised without a caller is refused and recorded nowhere
 *   7. an internal attribution is read only from the office's own callers
 *
 * Every case calls the engine's own functions on the engine's own board:
 * nothing is mocked, nothing is skipped, and each assertion can fail.
 *
 * Runs against an isolated state directory so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/agency-api-trust-boundary node tools/api_trust_boundary_test.js
 */
const fs = require('fs');
const path = require('path');

// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-api-trust-boundary');

const agency = require(path.join(__dirname, '..', 'agency.js'));
const office = require(path.join(__dirname, '..', 'server.js'));

// The Product Owner: one of the roles that may write an acceptance checklist.
const PO = { id: 'po', kind: 'agent', matrixRole: 'product_owner_product_manager', name: 'Product Owner', scopes: ['board', 'approve'] };
// An agent on the work: it may ask the owner a question, and the answer must
// name it rather than a name the request supplied.
const ENGINEER = { id: 'se', kind: 'agent', matrixRole: 'software_engineer', name: 'Sam Engineer', scopes: ['board'] };

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** The project as the board holds it right now. */
function projectOnBoard(id) {
  return agency.state().projects.find((p) => p.id === id) || null;
}

/** The project as the board holds it on disk. */
function projectOnDisk(id) {
  const onDisk = JSON.parse(fs.readFileSync(path.join(STATE, 'agency.json'), 'utf8'));
  return (onDisk.projects || []).find((p) => p.id === id) || null;
}

/**
 * Everything a triage may write, as one comparable value.
 *
 * The footprint is what the assertion is about: a refused triage must leave
 * the same footprint behind, in the office's memory and on its disk.
 */
function triageFootprint(p) {
  if (!p) return null;
  return JSON.stringify({
    status: p.status,
    goal: p.goal === undefined ? null : p.goal,
    budgetHours: p.budgetHours === undefined ? null : p.budgetHours,
    dueAt: p.dueAt === undefined ? null : p.dueAt,
    name: p.name === undefined ? null : p.name,
    acceptanceCriteria: (p.acceptanceCriteria || []).map((c) => ({ id: c.id, text: c.text })),
  });
}

console.log('--- a triage the office accepts writes the whole act ---');
{
  const project = agency.createProject({
    name: 'Trust boundary project',
    goal: 'Prove the order the triage writes in',
    budgetHours: 40,
  });
  const before = triageFootprint(projectOnBoard(project.id));
  const result = agency.triageProject(project.id, {
    caller: PO,
    criteria: [{ id: 'ac_1', text: 'The triage route answers 400 when the stage change is refused.' }],
    meta: {
      goal: 'Prove the order the triage writes in',
      budgetHours: 12,
      dueAt: 1893456000000,
      name: 'Trust boundary project (triaged)',
    },
  });
  check('the triage is accepted', result && result.ok === true, JSON.stringify(result && result.errors));
  const after = projectOnBoard(project.id);
  check('the project is triaged', after && after.status === 'triaged', after && after.status);
  check('the checklist is written', after && (after.acceptanceCriteria || []).length === 1,
    JSON.stringify(after && after.acceptanceCriteria));
  check('the metadata is written',
    after && after.budgetHours === 12 && after.name === 'Trust boundary project (triaged)' && after.dueAt === 1893456000000,
    JSON.stringify(after));
  check('the accepted triage changed the project', before !== triageFootprint(after));
}

console.log('--- a refused triage leaves the project exactly as it was ---');
{
  const project = agency.createProject({
    name: 'Refused triage project',
    goal: 'Refuse this triage',
    budgetHours: 30,
  });
  // Triage it once so the project leaves `registered`. The second triage is
  // the one the stage machine refuses, and that is the refusal SEC-06 is
  // about: the checklist and the metadata are both good, and the move is not.
  const first = agency.triageProject(project.id, {
    caller: PO,
    criteria: [{ id: 'ac_1', text: 'The record of the refused triage project carries the checklist exactly once.' }],
    meta: { goal: 'Refuse this triage', budgetHours: 30, name: 'Refused triage project' },
  });
  check('the first triage is accepted', first && first.ok === true, JSON.stringify(first && first.errors));

  const before = triageFootprint(projectOnBoard(project.id));
  const beforeDisk = triageFootprint(projectOnDisk(project.id));
  const refused = agency.triageProject(project.id, {
    caller: PO,
    criteria: [{ id: 'ac_2', text: 'The record of the refused triage project carries no second criterion.' }],
    meta: {
      goal: 'A goal the office must not accept',
      budgetHours: 999,
      dueAt: 1,
      name: 'A name the office must not accept',
    },
  });
  check('the second triage is refused', refused && refused.ok === false, JSON.stringify(refused));
  check('the refusal comes from the stage machine',
    refused && refused.reason === 'illegal_project_transition', refused && refused.reason);

  const after = triageFootprint(projectOnBoard(project.id));
  const afterDisk = triageFootprint(projectOnDisk(project.id));
  check('the project on the board is untouched', before === after, `${before} -> ${after}`);
  check('the project on disk is untouched', beforeDisk === afterDisk, `${beforeDisk} -> ${afterDisk}`);
  const still = projectOnBoard(project.id);
  check('the goal is untouched', still.goal === 'Refuse this triage', String(still.goal));
  check('the budget is untouched', still.budgetHours === 30, String(still.budgetHours));
  check('the name is untouched', still.name === 'Refused triage project', String(still.name));
  check('the checklist is untouched', (still.acceptanceCriteria || []).every((c) => c.id !== 'ac_2'),
    JSON.stringify(still.acceptanceCriteria));
}

console.log('--- a checklist the office refuses leaves the project untouched ---');
{
  const project = agency.createProject({
    name: 'Unfalsifiable checklist project',
    goal: 'Refuse this checklist',
    budgetHours: 25,
  });
  const before = triageFootprint(projectOnBoard(project.id));
  const refused = agency.triageProject(project.id, {
    caller: PO,
    // A goal, not a claim: it cannot be true or false (P2).
    criteria: [{ id: 'ac_1', text: 'The office should make the report nicer' }],
    meta: { goal: 'A goal the office must not accept', budgetHours: 777, name: 'A name the office must not accept' },
  });
  check('the triage is refused', refused && refused.ok === false, JSON.stringify(refused));
  check('the refusal names the criterion', refused && refused.reason === 'criterion_not_falsifiable', refused && refused.reason);
  const after = triageFootprint(projectOnBoard(project.id));
  check('the project is untouched', before === after, `${before} -> ${after}`);
  check('the project stays on its stage', projectOnBoard(project.id).status === 'registered', projectOnBoard(project.id).status);
  check('the budget is untouched', projectOnBoard(project.id).budgetHours === 25, String(projectOnBoard(project.id).budgetHours));
}

console.log('--- a decision is attributed to the office, not to the request ---');
{
  const raised = agency.raiseDecision({
    question: 'Should the office change its reporting rhythm?',
    options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }],
    requestedBy: 'Someone Else Entirely',
  }, { caller: ENGINEER });
  check('the decision is raised', raised && raised.ok !== false, JSON.stringify(raised));
  check('the decision carries the caller identity', raised && raised.requestedBy === 'Sam Engineer',
    raised && raised.requestedBy);
  check('the body does not name the asker', raised && raised.requestedBy !== 'Someone Else Entirely',
    raised && raised.requestedBy);
}

console.log('--- a decision with no caller is refused and recorded nowhere ---');
{
  const before = agency.listDecisions().length;
  const refused = agency.raiseDecision({ question: 'Who asked for this?' });
  check('the decision is refused', refused && refused.ok === false, JSON.stringify(refused));
  check('the refusal names the attribution', refused && refused.reason === 'attribution_required',
    refused && refused.reason);
  check('no decision is recorded', agency.listDecisions().length === before,
    `${before} before, ${agency.listDecisions().length} after`);
}

console.log('--- an internal attribution is read only from the office\'s own callers ---');
{
  const internal = agency.raiseDecision({ question: 'The meeting chose the scope' },
    { internal: true, attribution: 'meeting' });
  check('the internal attribution is recorded', internal && internal.requestedBy === 'meeting',
    internal && internal.requestedBy);
  const forged = agency.raiseDecision({ question: 'A forged internal source' }, { attribution: 'meeting' });
  check('an attribution without the internal mark is refused', forged && forged.ok === false, JSON.stringify(forged));
  check('the forged source is recorded nowhere',
    !agency.listDecisions().some((d) => d.question === 'A forged internal source'));
}

(async () => {
  office.initCredentialStore();
  await new Promise((resolve) => office.server.listen(0, '127.0.0.1', resolve));
  const BASE = `http://127.0.0.1:${office.server.address().port}`;
  const OWNER_TOKEN = `owner.${fs.readFileSync(path.join(STATE, 'owner.secret'), 'utf8').trim()}`;
  function hdr() { return { 'X-Agency-Token': OWNER_TOKEN, 'Content-Type': 'application/json' }; }

  console.log('--- SEC-07: a stage move by a non-owner is refused over HTTP ---');
  const p = agency.createProject({ name: 'HTTP stage owner', goal: 'prove', budgetHours: 20 });
  agency.transitionProject(p.id, 'triaged', { actingRole: 'product_owner_product_manager' });
  agency.setAcceptanceCriteria(p.id, [{ id: 'c1', text: 'The endpoint returns status code 204', met: false, metBy: [] }]);

  const before = agency.projectDetail(p.id).project.status;
  const res = await fetch(`${BASE}/api/agency/project/${p.id}/plan`, { method: 'POST', headers: hdr(), body: JSON.stringify({}) });
  let json = null;
  try { json = await res.json(); } catch (_) { json = null; }
  check('the plan route refuses a non-owner stage move',
    res.status === 400 && json && json.error && json.error.code === 'role_not_authorised',
    JSON.stringify(json));
  check('the HTTP refusal leaves the stage untouched',
    agency.projectDetail(p.id).project.status === before,
    agency.projectDetail(p.id).project.status);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
})();
