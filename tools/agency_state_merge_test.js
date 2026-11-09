'use strict';
/**
 * Verifies that the office's board does not lose a writer's work.
 *
 *   AC (a) a save after another writer added a task keeps that task in
 *          state/agency.json and adds the office's own new task;
 *   AC (b) a save with no interference keeps the office's new task and
 *          duplicates nothing;
 *   AC (c) ensureDailyTokenWatch() books the day's watch when the board has
 *          no task with the marker but the marker file claims the day was
 *          handled, and does not book a second one when the board carries it.
 *   AC (d) a save after another writer CHANGED an existing task keeps the
 *          other writer's change — the merge used to add records and drop
 *          every modification, so a task another office instance had already
 *          accepted came back as untouched work.
 *   AC (f) a save after another writer REMOVED a task does not bring the
 *          removed task back — the merge resolved modifications but not
 *          removals, so a cancelled task came back as open work.
 *
 * Runs against an isolated state directory, so it never touches live office
 * data.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const { prepareState, isScratch } = require('./test-state');
const STATE = prepareState('/tmp/agency-merge-test');

const agency = require(path.join(ROOT, 'agency.js'));
const watch = require(path.join(ROOT, 'daily-watch.js'));
const FILE = path.join(STATE, 'agency.json');

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

console.log('--- (a) a save after another writer added a task ---');
{
  check('state directory is scratch space', isScratch(STATE), STATE);
  const d = agency.state();
  const externalId = 'task_written_by_another_process_a';
  const officeId = 'task_written_by_this_office_a';

  const OTHER = `
const fs = require('fs');
const file = process.env.AGENCY_STATE_FILE;
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const project = (raw.projects || [])[0] || {};
const sprint = (raw.sprints || [])[0] || {};
raw.tasks.unshift({
  id: '${externalId}',
  projectId: project.id || null,
  sprintId: sprint.id || null,
  title: 'booked by another office instance',
  phase: 'Operations',
  role: 'it_support_service_desk',
  estimateHours: 1,
  points: 1,
  ownerId: null,
  status: 'backlog',
  gates: {},
  blockedReason: null,
  createdAt: Date.now(),
  startedAt: null,
  completedAt: null,
  dueAt: sprint.endDate || null,
  deliverable: null,
  acceptanceStatus: 'pending',
  attachments: [],
});
const tmp = file + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(raw, null, 2));
fs.renameSync(tmp, file);
`;
  execFileSync(process.execPath, ['-e', OTHER], {
    env: { ...process.env, AGENCY_STATE_FILE: FILE },
    encoding: 'utf8',
  });

  // The in-memory board is now stale: mutate it directly without re-reading.
  d.tasks.unshift({
    id: officeId,
    projectId: d.projects[0] ? d.projects[0].id : null,
    sprintId: d.sprints && d.sprints[0] ? d.sprints[0].id : null,
    title: 'booked by this office instance',
    phase: 'Development',
    role: 'software_engineer',
    estimateHours: 1,
    points: 1,
    ownerId: null,
    status: 'backlog',
    gates: {},
    blockedReason: null,
    createdAt: Date.now(),
    startedAt: null,
    completedAt: null,
    dueAt: null,
    deliverable: null,
    acceptanceStatus: 'pending',
    attachments: [],
  });

  const ok = agency.save();
  check('save succeeds', ok === true);
  const onDisk = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  check('the other writer\'s task survives the save',
    onDisk.tasks.some((t) => t.id === externalId));
  check('the office\'s own task is written',
    onDisk.tasks.some((t) => t.id === officeId));
  const all = onDisk.tasks.filter((t) => t.id === externalId || t.id === officeId);
  check('neither task is duplicated', all.length === 2, `found ${all.length}`);
}

console.log('--- (b) a save with no interference ---');
{
  const d = agency.state();
  const soloId = 'task_written_by_this_office_b';
  d.tasks.unshift({
    id: soloId,
    projectId: d.projects[0] ? d.projects[0].id : null,
    sprintId: d.sprints && d.sprints[0] ? d.sprints[0].id : null,
    title: 'booked without interference',
    phase: 'Development',
    role: 'software_engineer',
    estimateHours: 1,
    points: 1,
    ownerId: null,
    status: 'backlog',
    gates: {},
    blockedReason: null,
    createdAt: Date.now(),
    startedAt: null,
    completedAt: null,
    dueAt: null,
    deliverable: null,
    acceptanceStatus: 'pending',
    attachments: [],
  });
  const ok = agency.save();
  check('save succeeds', ok === true);
  const onDisk = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  check('the office\'s task is written', onDisk.tasks.some((t) => t.id === soloId));
  const copies = onDisk.tasks.filter((t) => t.id === soloId);
  check('the task is not duplicated', copies.length === 1, `found ${copies.length}`);
}

console.log('--- (d) a save after another writer changed an existing task ---');
{
  const d = agency.state();
  const target = d.tasks.find((t) => t.id);
  check('the board has a task to change', !!target, String(d.tasks.length));

  // The other writer moves the task to done and accepts it, on disk.
  const OTHER = `
const fs = require('fs');
const file = process.env.AGENCY_STATE_FILE;
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const t = raw.tasks.find(x => x.id === process.env.TARGET_ID);
t.status = 'done';
t.acceptanceStatus = 'accepted';
t.completedAt = 1700000000000;
t.deliverable = { kind: 'code', summary: 'accepted by another office instance', ref: 'abc1234' };
const tmp = file + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(raw, null, 2));
fs.renameSync(tmp, file);
`;
  execFileSync(process.execPath, ['-e', OTHER], {
    env: { ...process.env, AGENCY_STATE_FILE: FILE, TARGET_ID: target.id },
    encoding: 'utf8',
  });

  // The office's own board is stale: it renames the task and saves.
  target.title = 'renamed by this office instance';
  const ok = agency.save();
  check('save succeeds', ok === true);

  const onDisk = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const after = onDisk.tasks.find((t) => t.id === target.id);
  check('the other writer\'s status survives the save', after.status === 'done', String(after.status));
  check('the other writer\'s acceptance survives the save',
    after.acceptanceStatus === 'accepted', String(after.acceptanceStatus));
  check('the other writer\'s deliverable survives the save',
    !!after.deliverable && after.deliverable.ref === 'abc1234', JSON.stringify(after.deliverable));
  check('the office\'s own change to the same task survives too',
    after.title === 'renamed by this office instance', String(after.title));
  check('the task is not duplicated',
    onDisk.tasks.filter((t) => t.id === target.id).length === 1);
}

console.log('--- (e) two writers changing different fields of one task ---');
{
  const d = agency.state();
  const target = d.tasks.find((t) => t.id);

  // The other writer changes one field of the task on disk.
  const OTHER = `
const fs = require('fs');
const file = process.env.AGENCY_STATE_FILE;
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const t = raw.tasks.find(x => x.id === process.env.TARGET_ID);
t.ownerId = 'qa';
const tmp = file + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(raw, null, 2));
fs.renameSync(tmp, file);
`;
  execFileSync(process.execPath, ['-e', OTHER], {
    env: { ...process.env, AGENCY_STATE_FILE: FILE, TARGET_ID: target.id },
    encoding: 'utf8',
  });

  // The office changes a different field of the same task.
  target.estimateHours = 9;
  const ok = agency.save();
  check('save succeeds', ok === true);

  const onDisk = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const after = onDisk.tasks.find((t) => t.id === target.id);
  check('the other writer\'s field survives', after.ownerId === 'qa', String(after.ownerId));
  check('the office\'s field survives too', after.estimateHours === 9, String(after.estimateHours));
}

console.log('--- (f) a save after another writer removed a task ---');
{
  const d = agency.state();
  const target = d.tasks.find((t) => t.id
    && t.id !== 'task_written_by_another_process_a'
    && t.id !== 'task_written_by_this_office_a'
    && t.id !== 'task_written_by_this_office_b');
  check('the board has a task to remove', !!target, String(d.tasks.length));

  // The other writer cancels the task: it is gone from the file.
  const OTHER = `
const fs = require('fs');
const file = process.env.AGENCY_STATE_FILE;
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
raw.tasks = raw.tasks.filter(x => x.id !== process.env.TARGET_ID);
const tmp = file + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(raw, null, 2));
fs.renameSync(tmp, file);
`;
  execFileSync(process.execPath, ['-e', OTHER], {
    env: { ...process.env, AGENCY_STATE_FILE: FILE, TARGET_ID: target.id },
    encoding: 'utf8',
  });

  // The office's own board is stale: it still holds the cancelled task, and
  // it changes that task and adds one of its own before saving.
  target.title = 'renamed after the other writer cancelled it';
  const officeId = 'task_written_by_this_office_f';
  d.tasks.unshift({
    id: officeId,
    projectId: d.projects[0] ? d.projects[0].id : null,
    sprintId: d.sprints && d.sprints[0] ? d.sprints[0].id : null,
    title: 'booked by this office instance while another writer cancelled a task',
    phase: 'Development',
    role: 'software_engineer',
    estimateHours: 1,
    points: 1,
    ownerId: null,
    status: 'backlog',
    gates: {},
    blockedReason: null,
    createdAt: Date.now(),
    startedAt: null,
    completedAt: null,
    dueAt: null,
    deliverable: null,
    acceptanceStatus: 'pending',
    attachments: [],
  });

  const ok = agency.save();
  check('save succeeds', ok === true);

  const onDisk = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  check('the removed task is not back on disk',
    onDisk.tasks.filter((t) => t.id === target.id).length === 0,
    String(onDisk.tasks.filter((t) => t.id === target.id).length));
  check('the office\'s own task is written',
    onDisk.tasks.some((t) => t.id === officeId));
  check('the other writer\'s task from case (a) is unaffected',
    onDisk.tasks.some((t) => t.id === 'task_written_by_another_process_a'));
  check('the office\'s task from case (a) is unaffected',
    onDisk.tasks.some((t) => t.id === 'task_written_by_this_office_a'));
  check('the office\'s task from case (b) is unaffected',
    onDisk.tasks.some((t) => t.id === 'task_written_by_this_office_b'));
  check('the office\'s board no longer holds the removed task',
    !agency.state().tasks.some((t) => t.id === target.id));
}

console.log('--- (c) the daily watch is re-booked when its task vanishes ---');
{
  const NOON = new Date(2026, 9, 26, 12, 0, 0).getTime();
  const tasksWithMarker = (marker) => agency.state().tasks.filter((t) => String(t.title || '').includes(marker));

  // Marker claims the day was handled, but the task it named is not on the board.
  watch.writeState({ lastDate: watch.localDate(NOON), taskId: 'task_vanished_c' });
  const TODAY_MARKER = watch.markerFor(watch.localDate(NOON));
  check('the lost day starts with no watch task on the board',
    tasksWithMarker(TODAY_MARKER).length === 0, String(tasksWithMarker(TODAY_MARKER).length));

  const rebooked = watch.ensureDailyTokenWatch({ agency, now: NOON });
  check('a day whose task vanished is booked again',
    rebooked.ok === true && rebooked.action === 'created' && rebooked.reason === 'rebooked_lost_task',
    JSON.stringify(rebooked));

  const onBoard = tasksWithMarker(TODAY_MARKER);
  check('the board carries the day\'s watch again', onBoard.length === 1, String(onBoard.length));
  check('the re-booked task is the one that was returned',
    onBoard.length === 1 && onBoard[0].id === rebooked.taskId);
  check('the marker file names the task on the board',
    watch.readState().taskId === onBoard[0].id && watch.readState().lastDate === watch.localDate(NOON));

  const again = watch.ensureDailyTokenWatch({ agency, now: NOON });
  check('a day that is on the board books nothing',
    again.action === 'skipped' && again.reason === 'already_on_board', JSON.stringify(again));
  check('the board still holds one watch task for the day',
    tasksWithMarker(TODAY_MARKER).length === 1, String(tasksWithMarker(TODAY_MARKER).length));

  // An office-booked task for the day is also treated as already on the board.
  const TOMORROW = new Date(2026, 9, 27, 12, 0, 0).getTime();
  const TOMORROW_MARKER = watch.markerFor(watch.localDate(TOMORROW));
  const booked = agency.createTask({
    title: `Token optimisation watch ${TOMORROW_MARKER}`,
    phase: watch.WATCH_PHASE,
    role: watch.WATCH_ROLE,
    estimateHours: watch.WATCH_HOURS,
    ownerId: watch.WATCH_OWNER,
  });
  check('the office can book the watch task itself', !!booked && !!booked.id, JSON.stringify(booked && booked.id));
  const skipped = watch.ensureDailyTokenWatch({ agency, now: TOMORROW });
  check('a day already on the board books nothing',
    skipped.action === 'skipped' && skipped.reason === 'already_on_board', JSON.stringify(skipped));
  check('the marker file names that task',
    watch.readState().taskId === booked.id && watch.readState().lastDate === watch.localDate(TOMORROW));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
