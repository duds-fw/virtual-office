'use strict';
/**
 * Proves that a decision names the task it changed, and that the task keeps
 * that name:
 *   1. a decision raised naming a task records the decision's id on the task
 *   2. answering that decision names the task in its effect report
 *   3. a decision that names no task leaves every task untouched
 *   4. the id on the task is the one the engine minted, never one the caller
 *      supplied in the request body
 *   5. the field survives a save and a reload of the board
 *   6. a later write to the task does not drop the field
 *
 * Every case calls the engine's own functions on the engine's own board:
 * nothing is mocked, nothing is skipped, and each assertion can fail.
 *
 * Runs against an isolated state directory so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/agency-decision-task node tools/decision_task_test.js
 */
const fs = require('fs');
const path = require('path');

// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-decision-task');

const agency = require(path.join(__dirname, '..', 'agency.js'));
// The owner writes to the board wherever they please: the office's own
// principals may write any task.
const OWNER = { id: 'owner', kind: 'owner', matrixRole: 'client', name: 'Owner', scopes: ['board', 'client'] };

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** What every task on the board carries, so two boards can be compared. */
function boardDecisionIds() {
  return agency.state().tasks.map((t) => `${t.id}:${t.decisionId === undefined ? 'none' : t.decisionId}`);
}

/** The task as the board holds it right now. */
function taskOnBoard(id) {
  return agency.state().tasks.find((t) => t.id === id) || null;
}

console.log('--- a decision names the task it changed ---');
{
  const t = agency.createTask({
    title: 'Decision naming',
    phase: 'Planning',
    role: 'product_owner_product_manager',
    estimateHours: 4,
  });
  const decision = agency.raiseDecision({
    question: 'Ship behind a flag, or wait for the full feedback UI?',
    context: 'Affects the delivery date.',
    options: [{ id: 'flag', label: 'Ship behind a flag' }, { id: 'wait', label: 'Wait for the full UI' }],
    taskId: t.id,
  }, { caller: OWNER });
  const named = taskOnBoard(t.id);
  check('the decision carries an id the engine minted',
    /^dec_[0-9a-z]{5}$/.test(decision.id || ''), decision.id);
  check('the task carries the decision id',
    !!named && named.decisionId === decision.id,
    named ? String(named.decisionId) : 'task gone');

  const answered = agency.answerDecision(decision.id, 'flag', 'owner');
  check('the decision is answered', answered.ok === true, JSON.stringify(answered));
  check('the effect report names the task the decision touched',
    (answered.effects || []).some((e) => e.indexOf('Decision naming') >= 0),
    JSON.stringify(answered.effects));
}

console.log('--- a decision that names no task changes nothing ---');
{
  const before = boardDecisionIds();
  const free = agency.raiseDecision({
    question: 'Should the office change its reporting rhythm?',
    options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }],
  }, { caller: OWNER });
  const after = boardDecisionIds();
  check('the decision names no task', free.taskId === null, String(free.taskId));
  check('every task is untouched by a decision that names none',
    JSON.stringify(before) === JSON.stringify(after),
    `${before.length} tasks before, ${after.length} after`);
}

console.log('--- the id on the task is the engine\'s own ---');
{
  const t = agency.createTask({
    title: 'Decision id provenance',
    phase: 'Planning',
    role: 'product_owner_product_manager',
    estimateHours: 4,
  });
  // The body the HTTP route hands the engine: an id in it is the caller's
  // claim about the decision, never the office's record of one.
  const decision = agency.raiseDecision({
    question: 'Who decides here?',
    options: [{ id: 'a', label: 'A' }],
    taskId: t.id,
    id: 'dec_caller_supplied',
    decisionId: 'dec_caller_supplied',
  }, { caller: OWNER });
  const named = taskOnBoard(t.id);
  check('the engine mints its own decision id',
    decision.id !== 'dec_caller_supplied', decision.id);
  check('the task carries the minted id, not the caller\'s',
    !!named && named.decisionId === decision.id,
    named ? String(named.decisionId) : 'task gone');
  check('the caller\'s id is nowhere on the task',
    !!named && named.decisionId !== 'dec_caller_supplied',
    named ? String(named.decisionId) : 'task gone');
}

console.log('--- the field survives a save and a reload ---');
{
  const t = agency.createTask({
    title: 'Decision round trip',
    phase: 'Planning',
    role: 'product_owner_product_manager',
    estimateHours: 4,
  });
  const decision = agency.raiseDecision({
    question: 'Proceed with the round trip?',
    options: [{ id: 'yes', label: 'Yes' }],
    taskId: t.id,
  }, { caller: OWNER });

  const onDisk = JSON.parse(fs.readFileSync(path.join(STATE, 'agency.json'), 'utf8'));
  const diskTask = (onDisk.tasks || []).find((x) => x.id === t.id);
  check('the task on disk carries the decision id',
    !!diskTask && diskTask.decisionId === decision.id,
    diskTask ? String(diskTask.decisionId) : 'task gone');

  // A second instance of the engine reads the book from disk: the id is there
  // after the round trip, not only in the memory of the process that wrote it.
  const agencyPath = path.join(__dirname, '..', 'agency.js');
  delete require.cache[require.resolve(agencyPath)];
  const reloaded = require(agencyPath);
  const reloadedTask = reloaded.state().tasks.find((x) => x.id === t.id);
  check('a reloaded engine reads the decision id back',
    !!reloadedTask && reloadedTask.decisionId === decision.id,
    reloadedTask ? String(reloadedTask.decisionId) : 'task gone');
}

console.log('--- a later write to the task keeps the decision id ---');
{
  const t = agency.createTask({
    title: 'Decision survives writes',
    phase: 'Planning',
    role: 'product_owner_product_manager',
    estimateHours: 4,
  });
  const decision = agency.raiseDecision({
    question: 'Proceed with the work?',
    options: [{ id: 'yes', label: 'Yes' }],
    taskId: t.id,
  }, { caller: OWNER });
  const patched = agency.updateTask(t.id, { description: 'The brief grew.' }, OWNER);
  check('the patch is accepted', patched.ok === true, JSON.stringify(patched));
  const blocked = agency.setTaskStatus(t.id, 'blocked', 'waiting for the owner', OWNER);
  check('the status write is accepted', blocked.ok === true, JSON.stringify(blocked));
  const named = taskOnBoard(t.id);
  check('the decision id survives a later write to the task',
    !!named && named.decisionId === decision.id,
    named ? String(named.decisionId) : 'task gone');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
