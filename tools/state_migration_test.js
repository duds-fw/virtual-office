'use strict';
/**
 * Verifies the migration path of the state file on disk, end to end.
 *
 * The unit harnesses ask the repair what it does to a record. What nobody
 * proved is the path the office actually takes: a legacy-shaped FILE on disk,
 * booted by a real office instance, is repaired and written back — and booted
 * again, where the second boot costs a read and no write.
 *
 *   1. a project with the legacy status `active` becomes `delivering`
 *   2. a status the office does not recognise becomes `registered`, and the
 *      original is kept in `legacyStatus` — never discarded
 *   3. a project missing the pipeline fields gains them, with their empty values
 *   4. a task missing `acceptanceStatus` gains `pending`
 *   5. a task closed before the deliverable field existed gains a deliverable
 *      that says so honestly, marked `migrated: true`
 *   6. a task whose role no agent could ever hold is re-derived from the phase
 *      table, its owner is cleared, and it returns to `backlog`
 *   7. the repair is written once: the second boot leaves the file's mtime and
 *      size untouched and serves the same board
 *   8. the repair repeats safely in memory: the already-migrated file loads
 *      again with nothing to report and nothing to write
 *
 * The write is proved with the file's own mtime: the harness stamps the file
 * with a sentinel before each boot, so a boot that wrote it is told apart
 * from a boot that did not, whatever the clock's resolution is.
 *
 * Runs against an isolated state directory, so it never touches live office data.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const { prepareState, isScratch } = require('./test-state');
const STATE = prepareState('/tmp/agency-state-migration-test');
const FILE = path.join(STATE, 'agency.json');
// The office root this harness runs the office from, so the parent and the
// child office read the same roster.
const SENTINEL = 1000000000;

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** True when the value is the empty value the model gives that field. */
function same(value, empty) {
  if (Array.isArray(empty)) return Array.isArray(value) && JSON.stringify(value) === JSON.stringify(empty);
  return value === empty;
}

/** Stamp the state file with a sentinel mtime, and report the mtime it took. */
function stamp() {
  fs.utimesSync(FILE, SENTINEL, SENTINEL);
  return fs.statSync(FILE).mtimeMs;
}

/** The office, booted against this harness's state directory, in a child. */
function boot() {
  const res = spawnSync(process.execPath, ['-e', `
const agency = require(process.env.AGENCY_MODULE);
const board = agency.state();
process.stdout.write(process.env.AGENCY_MARK + JSON.stringify({ projects: board.projects, tasks: board.tasks }));
`], {
    env: {
      ...process.env,
      AGENCY_STATE_DIR: STATE,
      AGENCY_CREDENTIALS_FILE: path.join(STATE, 'credentials.json'),
      AGENCY_OWNER_SECRET_FILE: path.join(STATE, 'owner.secret'),
      AGENCY_MODULE: path.join(ROOT, 'agency.js'),
      AGENCY_MARK: '__BOARD__',
    },
    encoding: 'utf8',
    timeout: 60000,
  });
  const out = res.stdout || '';
  const at = out.indexOf('__BOARD__');
  let board = null;
  if (at !== -1) {
    try { board = JSON.parse(out.slice(at + '__BOARD__'.length)); } catch (e) { board = null; }
  }
  return {
    ok: res.status === 0 && board !== null,
    board,
    log: (at === -1 ? out : out.slice(0, at)).trim(),
    err: (res.stderr || '').trim(),
    status: res.status,
  };
}

// ---------------------------------------------------------------- the file

const T0 = 1700000000000;
const DAY = 24 * 60 * 60 * 1000;

/** A task as the old office wrote it: no `acceptanceStatus` on it. */
function legacyTask(extra) {
  return Object.assign({
    projectId: 'proj_legacy_active', sprintId: 'sprint_legacy', title: 'a task the old office wrote',
    phase: 'Development', role: 'software_engineer', estimateHours: 4, points: 2, ownerId: 'se',
    status: 'backlog', gates: {}, blockedReason: null, createdAt: T0, startedAt: null, completedAt: null,
    dueAt: null, deliverable: null, attachments: [],
  }, extra);
}

const LEGACY = {
  projects: [
    { id: 'proj_legacy_active', name: 'A project the old office had in flight', goal: 'g', client: 'internal', status: 'active', budgetHours: 40, createdAt: T0 },
    { id: 'proj_legacy_unknown', name: 'A project carrying a status nobody knows', goal: 'g', client: 'internal', status: 'shipped', budgetHours: 40, createdAt: T0 },
    { id: 'proj_legacy_bare', name: 'A project written before the pipeline fields existed', goal: 'g', client: 'internal', status: 'planning', budgetHours: 40, createdAt: T0 },
  ],
  sprints: [
    { id: 'sprint_legacy', projectId: 'proj_legacy_active', name: 'Sprint 1', goal: 'g', startDate: T0, endDate: T0 + 14 * DAY, status: 'active', createdAt: T0 },
  ],
  tasks: [
    legacyTask({ id: 'task_legacy_no_acceptance', title: 'booked before acceptanceStatus existed', status: 'ready' }),
    legacyTask({ id: 'task_legacy_closed', title: 'closed before the deliverable field existed', status: 'done', acceptanceStatus: 'accepted', startedAt: T0 + 1000, completedAt: T0 + 2000 }),
    legacyTask({ id: 'task_legacy_role', title: 'carries a role no agent could ever hold', phase: 'Planning', role: 'orchestrator_lead', status: 'ready' }),
  ],
  escalations: [], decisions: [], standups: [], activity: [], lessons: [], agentSessions: {}, createdAt: T0,
};

const find = (list, id) => (list || []).find((r) => r && r.id === id) || {};

console.log('--- the harness owns its state directory ---');
check('the state directory is scratch space', isScratch(STATE), STATE);
check('the state file is inside the scratch directory', FILE.startsWith(STATE), FILE);

console.log('--- a legacy file on disk, booted by a real office instance ---');
fs.writeFileSync(FILE, JSON.stringify(LEGACY, null, 2));
const stampOne = stamp();
const first = boot();
check('the office booted against the legacy state file', first.ok, first.err || `status ${first.status}`);
check('the boot reported the repair it made', /migrated \d+ legacy record/.test(first.log), first.log || '(no log)');
check('the boot named the legacy status it repaired', /active/.test(first.log), first.log || '(no log)');

const projects = (first.board && first.board.projects) || [];
const tasks = (first.board && first.board.tasks) || [];
check('the board the office served holds the three legacy projects', projects.length === 3, `${projects.length} project(s)`);
check('the board the office served holds the three legacy tasks', tasks.length === 3, `${tasks.length} task(s)`);

const active = find(projects, 'proj_legacy_active');
check('the legacy `active` project became `delivering`', active.status === 'delivering', active.status);
const unknown = find(projects, 'proj_legacy_unknown');
check('a project with an unrecognised status became `registered`', unknown.status === 'registered', unknown.status);
check('the unrecognised status was kept in `legacyStatus`, not discarded', unknown.legacyStatus === 'shipped', unknown.legacyStatus);

const bare = find(projects, 'proj_legacy_bare');
const PIPELINE_FIELDS = {
  acceptanceCriteria: [], delivery: null, dueAt: null, triagedAt: null, acceptedAt: null,
  closedAt: null, acceptedBy: null, ratified: false, handoff: null,
};
for (const [field, empty] of Object.entries(PIPELINE_FIELDS)) {
  check(`the project missing the pipeline fields gained \`${field}\``,
    same(bare[field], empty), JSON.stringify(bare[field]));
}

const noAcceptance = find(tasks, 'task_legacy_no_acceptance');
check('a task missing `acceptanceStatus` was backfilled to `pending`',
  noAcceptance.acceptanceStatus === 'pending', noAcceptance.acceptanceStatus);
const closed = find(tasks, 'task_legacy_closed');
check('a task closed before the deliverable field existed gained a deliverable',
  !!closed.deliverable, JSON.stringify(closed.deliverable));
check('that deliverable says so honestly and is marked as migrated',
  !!closed.deliverable && closed.deliverable.migrated === true &&
    /before the deliverable field existed/.test(closed.deliverable.summary),
  JSON.stringify(closed.deliverable && closed.deliverable.summary));
check('that deliverable is stamped with the time the task actually closed',
  !!closed.deliverable && closed.deliverable.at === closed.completedAt,
  `${closed.deliverable && closed.deliverable.at} against ${closed.completedAt}`);
check('the closed task kept the role it was delivered under',
  closed.role === 'software_engineer', closed.role);

// The engine, asked for the role the phase table names, is the oracle here.
const agency = require(path.join(ROOT, 'agency.js'));
const unstaffable = find(tasks, 'task_legacy_role');
check('the role the task carried was one no agent on the roster could hold',
  !agency.ROSTER.some((a) => a.matrixRole === 'orchestrator_lead' && !a.manager && a.subagent),
  agency.ROSTER.filter((a) => a.matrixRole === 'orchestrator_lead').map((a) => `${a.id} manager=${a.manager}`).join(', ') || 'nobody holds it');
check('the role was re-derived from the phase table',
  unstaffable.role === agency.PHASE_ROLE.Planning, `${unstaffable.role} against ${agency.PHASE_ROLE.Planning}`);
check('the re-derived role is one the office can staff',
  unstaffable.role === agency.defaultRoleForPhase('Planning'), `${unstaffable.role} against ${agency.defaultRoleForPhase('Planning')}`);
check('the owner that no longer qualified was cleared',
  unstaffable.ownerId === null, String(unstaffable.ownerId));
check('the task returned to `backlog`', unstaffable.status === 'backlog', unstaffable.status);

console.log('--- the repair reached the file on disk ---');
const afterFirst = fs.statSync(FILE);
check('the office wrote the repaired board over the legacy file',
  Math.abs(afterFirst.mtimeMs - stampOne) > 1000, `mtime ${afterFirst.mtimeMs}, stamp ${stampOne}`);
let onDisk = { projects: [], tasks: [] };
try { onDisk = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { onDisk = { projects: [], tasks: [] }; }
check('the file on disk holds no legacy `active` status',
  !onDisk.projects.some((p) => p.status === 'active'), JSON.stringify(onDisk.projects.map((p) => p.status)));
check('the file on disk holds the repaired project statuses',
  find(onDisk.projects, 'proj_legacy_active').status === 'delivering' &&
  find(onDisk.projects, 'proj_legacy_unknown').status === 'registered' &&
  find(onDisk.projects, 'proj_legacy_unknown').legacyStatus === 'shipped',
  JSON.stringify(onDisk.projects.map((p) => [p.id, p.status, p.legacyStatus])));
check('the file on disk holds the repaired tasks',
  find(onDisk.tasks, 'task_legacy_no_acceptance').acceptanceStatus === 'pending' &&
  !!find(onDisk.tasks, 'task_legacy_closed').deliverable &&
  find(onDisk.tasks, 'task_legacy_role').status === 'backlog' &&
  find(onDisk.tasks, 'task_legacy_role').ownerId === null,
  JSON.stringify(onDisk.tasks.map((t) => [t.id, t.status, t.ownerId])));
check('the board the office served is the file on disk',
  JSON.stringify(onDisk.projects) === JSON.stringify(projects) &&
  JSON.stringify(onDisk.tasks) === JSON.stringify(tasks),
  `file holds ${(onDisk.tasks || []).length} task(s), the board ${tasks.length}`);

console.log('--- a second boot costs a read and no write ---');
const stampTwo = stamp();
const beforeSecond = fs.statSync(FILE);
check('the harness stamped the file with a sentinel the office cannot mistake for now',
  Math.abs(stampTwo - Date.now()) > 60000, `stamp ${stampTwo}`);
const second = boot();
const afterSecond = fs.statSync(FILE);
check('the second boot succeeded', second.ok, second.err || `status ${second.status}`);
check('the second boot did not write the file',
  Math.abs(afterSecond.mtimeMs - stampTwo) < 1, `mtime ${afterSecond.mtimeMs}, stamp ${stampTwo}`);
check('the second boot did not change the file size',
  afterSecond.size === beforeSecond.size, `${afterSecond.size} against ${beforeSecond.size}`);
check('the second boot reported no repair', !/migrated/.test(second.log), second.log || '(no log)');
check('the board the second boot served is the board the first boot served',
  JSON.stringify(second.board) === JSON.stringify(first.board), 'the two boards differ');

console.log('--- the repair is safe to repeat in memory ---');
const stampThree = stamp();
const said = [];
const realLog = console.log;
console.log = (...args) => { said.push(args.join(' ')); realLog.apply(console, args); };
let inMemory = null;
try {
  inMemory = agency.load();
} finally {
  console.log = realLog;
}
check('loading the already-migrated file again reports no change',
  !said.some((line) => /migrated/.test(line)), said.join(' | ') || '(nothing said)');
check('loading the already-migrated file again changed nothing',
  !!inMemory && JSON.stringify(inMemory.projects) === JSON.stringify(onDisk.projects) &&
  JSON.stringify(inMemory.tasks) === JSON.stringify(onDisk.tasks), 'the board and the file differ');
const afterInMemory = fs.statSync(FILE);
check('the repeat load did not write the file either',
  Math.abs(afterInMemory.mtimeMs - stampThree) < 1, `mtime ${afterInMemory.mtimeMs}, stamp ${stampThree}`);
const projectNotes = onDisk.projects.map((p) => agency.pipeline.migrateProject(p));
const taskNotes = onDisk.tasks.map((t) => agency.pipeline.migrateTask(t));
check('every project on disk is already on the pipeline model',
  projectNotes.every((r) => r.changed === false), JSON.stringify(projectNotes.map((r) => r.notes)));
check('every task on disk is already on the pipeline model',
  taskNotes.every((r) => r.changed === false), JSON.stringify(taskNotes.map((r) => r.notes)));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
