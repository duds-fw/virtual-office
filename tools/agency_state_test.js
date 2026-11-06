'use strict';
/**
 * Verifies that the state file on disk is the truth for a long-lived office.
 *
 * The state file is shared. A second office instance — or any other tool that
 * writes it — changes the same book. An office that keeps the state it read
 * minutes ago in memory and writes that copy back drops the other process's
 * work: on 2026-11-06 a second instance booked the daily token-watch task,
 * died on EADDRINUSE, and the surviving office's next save removed the task
 * from the board and from the file. The daily-watch marker still said the day
 * was done, so the task never came back.
 *
 *   AC1  a long-lived instance does not clobber a change written by another
 *        process — the external record survives the instance's own write
 *   AC2  a change written by another process is visible to the next operation
 *        of a long-lived instance
 *   AC3  the state file is still written atomically — a tmp file is written
 *        and renamed, and nothing is left behind
 *
 * Runs against an isolated state directory, so it never touches live office
 * data. No ports, no network: the other writer is a child node process that
 * only touches the scratch state file.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState, isScratch } = require('./test-state');
const STATE = prepareState('/tmp/agency-state-test');

const agency = require(path.join(ROOT, 'agency.js'));
const FILE = path.join(STATE, 'agency.json');
const TMP = FILE + '.tmp';

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/**
 * Another process writes the state file: a second office instance would do
 * exactly this — read the book, add its own work, write the book back.
 *
 * The write is atomic (tmp file, then rename), like every other writer of
 * this file, so the office never sees half a board.
 */
const OTHER_PROCESS = `
const fs = require('fs');
const file = process.env.AGENCY_STATE_FILE;
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const project = (raw.projects || [])[0] || {};
const sprint = (raw.sprints || [])[0] || {};
raw.tasks.unshift({
  id: 'task_written_by_another_process',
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
raw.activity.unshift({
  time: Date.now(),
  who: 'Another office instance',
  text: 'booked a task while another instance was running',
});
const tmp = file + '.tmp';
fs.writeFileSync(tmp, JSON.stringify(raw, null, 2));
fs.renameSync(tmp, file);
`;

console.log('--- the harness owns its state directory ---');
{
  check('the state directory is scratch space', isScratch(STATE), STATE);
  check('the state file is inside the scratch directory', FILE.startsWith(STATE), FILE);
}

console.log('--- the long-lived instance loads the state ---');
{
  const board = agency.state();
  check('the office has a board to work with', board && Array.isArray(board.tasks), String(board && board.tasks && board.tasks.length));
  check('the office wrote its state file', fs.existsSync(FILE));
}

console.log('--- another process writes the state file ---');
{
  execFileSync(process.execPath, ['-e', OTHER_PROCESS], {
    env: { ...process.env, AGENCY_STATE_FILE: FILE },
    encoding: 'utf8',
  });
  const onDisk = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  check('the other process wrote to the state file',
    onDisk.tasks.some((t) => t.id === 'task_written_by_another_process'));
  check('the other process left no tmp file behind', !fs.existsSync(TMP));
}

console.log('--- a change written by another process is visible to the next operation ---');
{
  const board = agency.state();
  const found = board.tasks.find((t) => t.id === 'task_written_by_another_process');
  check('a change written by another process is visible to the next operation of a long-lived instance',
    !!found, `board holds ${board.tasks.length} task(s)`);
  check('the external record is the one that was written', !!found && found.title === 'booked by another office instance',
    found && found.title);
}

console.log('--- a long-lived instance does not clobber a change written by another process ---');
{
  const created = agency.createTask({
    title: 'booked by the long-lived instance',
    phase: 'Development',
    role: 'software_engineer',
    estimateHours: 1,
  });
  check('the long-lived instance can still book work', !!created && !!created.id, JSON.stringify(created && created.id));

  const onDisk = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  check('a long-lived instance does not clobber a change written by another process',
    onDisk.tasks.some((t) => t.id === 'task_written_by_another_process'),
    `file holds ${onDisk.tasks.length} task(s)`);
  check('the instance wrote its own change as well',
    onDisk.tasks.some((t) => t.id === created.id));
  check('the external change is still visible through agency.state()',
    agency.state().tasks.some((t) => t.id === 'task_written_by_another_process'));
}

console.log('--- the state file is still written atomically ---');
{
  check('the state file is written without leaving a tmp file behind', !fs.existsSync(TMP), TMP);
  const raw = fs.readFileSync(FILE, 'utf8');
  check('the state file is complete JSON', (() => { try { JSON.parse(raw); return true; } catch (e) { return false; } })());
  check('the state file holds the whole board, not a fragment',
    JSON.parse(raw).tasks.length >= 2, `${JSON.parse(raw).tasks.length} task(s)`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
