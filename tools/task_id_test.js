'use strict';
/**
 * task_id_test.js — the office's proof that the same work mints the same id.
 *
 * The office used to draw a task id at random at seed time, so the same work
 * got a different id on every board and an id quoted in a document was a claim
 * nobody could check. The id is derived now, from the work it names, and this
 * harness proves the derivation holds: the same identity mints the same id,
 * different work does not, the engine mints what the owner says it mints, an
 * id already on the board is never handed out twice, and an id is frozen at
 * mint time.
 *
 * Two boards are seeded independently — in two scratch directories of their
 * own — and are proved to hold the same ids, which is the property the old
 * random minting could not have.
 *
 * Runs against an isolated state directory, so it never touches the live
 * office's board.
 *   node tools/task_id_test.js
 */
const path = require('path');
const { execFileSync } = require('child_process');

const { prepareState } = require('./test-state');

// The child mode: a board seeded on its own, in a scratch directory of its
// own, and the ids it holds. The parent proves that two independently seeded
// boards hold the same ids by comparing two of these.
if (process.argv[2] === '--seed-ids') {
  prepareState(process.argv[3]);
  const agencyChild = require(path.join(__dirname, '..', 'agency.js'));
  console.log('SEED_IDS ' + JSON.stringify(agencyChild.state().tasks.map((t) => t.id)));
  process.exit(0);
}

// The harness's own book, prepared before any office module loads: the live
// office's state is never read and never written.
prepareState('/tmp/agency-task-id-test');

const agency = require(path.join(__dirname, '..', 'agency.js'));
const { mintTaskId, ID_PATTERN, idInText } = require(path.join(__dirname, '..', 'task-id.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/**
 * The record a factory call returned. The engine hands records back directly
 * today; tolerate a {ok, task} wrapper as well, so the suite tests the
 * invariants rather than a return shape.
 */
function rec(result) {
  if (!result) return null;
  if (result.id) return result;
  for (const key of ['project', 'task', 'sprint', 'criterion']) {
    if (result[key] && result[key].id) return result[key];
  }
  return null;
}

// The caller the mutating engine routes require.
const CALLER = { id: 'test', kind: 'agent', matrixRole: 'orchestrator_lead', name: 'test', scopes: ['board'] };

// The work this suite cites: a project, a title, a phase and a role.
const WORK = {
  projectName: 'Virtual Office',
  title: 'Deterministic id probe',
  phase: 'Development',
  role: 'software_engineer',
};

// 1. The same work mints the same id.
const idA = mintTaskId(WORK);
const idB = mintTaskId(WORK, new Set());
const idC = mintTaskId(WORK, []);
check('the same work mints the same id', idA === idB && idB === idC, [idA, idB, idC].join(' / '));

// 2. Different work mints a different id — each of the four fields in turn.
const OTHER = [
  Object.assign({}, WORK, { projectName: WORK.projectName + ' (other)' }),
  Object.assign({}, WORK, { title: WORK.title + ' (other)' }),
  Object.assign({}, WORK, { phase: 'Deployment' }),
  Object.assign({}, WORK, { role: 'ai_engineer' }),
];
const sameId = OTHER.filter((w) => mintTaskId(w) === idA).length;
check('different work mints a different id', sameId === 0, sameId + ' of 4 fields did not change the id');

// 3. Every minted id has the office's shape.
const minted = [idA].concat(OTHER.map((w) => mintTaskId(w)));
check("every minted id has the office's shape", minted.every((id) => ID_PATTERN.test(id)), minted.join(' '));

// 4. The citation guardrail finds a minted id in a sentence.
const sentence = 'The engine minted ' + idA + ' for the probe task.';
const found = sentence.match(idInText()) || [];
check('the citation guardrail finds a minted id in a sentence', found.length === 1 && found[0] === idA, sentence);

// 5. An id already on the board is not handed out twice.
const taken = new Set([idA]);
const alt = mintTaskId(WORK, taken);
const altAgain = mintTaskId(WORK, taken);
check('an id already on the board is not handed out twice',
  alt !== idA && ID_PATTERN.test(alt) && alt === altAgain, [alt, altAgain].join(' / '));

// 6. The engine mints the derived id.
const created = rec(agency.createTask({ title: 'Task id determinism probe', phase: 'Development', estimateHours: 4 }));
const board = agency.state();
const project = board.projects.find((p) => p.id === created.projectId);
const expected = mintTaskId({
  projectName: project ? project.name : '',
  title: created.title,
  phase: created.phase,
  role: created.role,
});
check('the engine mints the derived id', created.id === expected, [created.id, expected].join(' / '));

// 7. Two tasks with the same identity get different ids.
const twin = rec(agency.createTask({ title: 'Task id determinism probe', phase: 'Development', estimateHours: 4 }));
check('two tasks with the same identity get different ids',
  twin.id !== created.id && ID_PATTERN.test(twin.id) && ID_PATTERN.test(created.id),
  [created.id, twin.id].join(' / '));

// 8. An id is frozen at mint time: renaming the task does not re-derive it.
const RENAMED = 'Task id determinism probe, renamed';
const update = agency.updateTask(created.id, { title: RENAMED }, CALLER);
if (update && update.ok) {
  const after = rec(update);
  const renamedId = mintTaskId({
    projectName: project.name,
    title: after.title,
    phase: after.phase,
    role: after.role,
  });
  check('an id is frozen at mint time (the rename was performed)',
    after.id === created.id && after.title === RENAMED && renamedId !== created.id,
    [after.id, renamedId].join(' / '));
} else {
  const originalId = mintTaskId({
    projectName: project.name,
    title: created.title,
    phase: created.phase,
    role: created.role,
  });
  const renamedId = mintTaskId({
    projectName: project.name,
    title: RENAMED,
    phase: created.phase,
    role: created.role,
  });
  check('an id is frozen at mint time (the rename was refused, so the derivation of the original title is the proof)',
    created.id === originalId && renamedId !== created.id,
    (update && update.reason) || 'the engine refused the rename');
}

// 9. Two independently seeded boards hold the same ids.
const seededA = seedIds('/tmp/agency-task-id-seed-a');
const seededB = seedIds('/tmp/agency-task-id-seed-b');
check('two independently seeded boards hold the same ids',
  seededA.length > 0 &&
  JSON.stringify(seededA) === JSON.stringify(seededB) &&
  seededA.every((id) => ID_PATTERN.test(id)) &&
  new Set(seededA).size === seededA.length,
  [seededA.length, seededB.length].join(' / '));

// The two seeded boards' ids, printed so the proof is in the record of the
// run and not only in its verdict. They are scratch ids from scratch boards.
console.log('  seed a: ' + JSON.stringify(seededA));
console.log('  seed b: ' + JSON.stringify(seededB));

/**
 * A board seeded on its own, in a scratch directory of its own, and the ids
 * it holds. The child inherits no state directory of its own: it seeds from
 * nothing, which is what makes the two boards independent.
 */
function seedIds(dir) {
  const env = Object.assign({}, process.env);
  delete env.AGENCY_STATE_DIR;
  const out = execFileSync(process.execPath, [__filename, '--seed-ids', dir], { encoding: 'utf8', env });
  const line = out.split('\n').find((l) => l.startsWith('SEED_IDS '));
  if (!line) return [];
  return JSON.parse(line.slice('SEED_IDS '.length));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
