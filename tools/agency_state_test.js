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

console.log('--- the state file round-trips the board ---');
{
  // `lessons` and `agentSessions` are merge targets that the seed does not
  // emit, so the board has to carry them before the file can hold them.
  const d = agency.load();
  if (!Array.isArray(d.lessons)) d.lessons = [];
  if (!d.agentSessions || typeof d.agentSessions !== 'object' || Array.isArray(d.agentSessions)) d.agentSessions = {};
  d.agentSessions.qa = {
    agentId: 'qa',
    status: 'idle',
    currentTaskId: null,
    currentTaskTitle: 'booked by the state round-trip test',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  agency.save();

  const raw = fs.readFileSync(FILE, 'utf8');
  let parsed = null;
  let parseError = null;
  try { parsed = JSON.parse(raw); } catch (e) { parseError = e; }
  check('the state file on disk parses as JSON', !!parsed && !parseError,
    parseError ? parseError.message : 'parsed');

  const board = agency.state();
  const boardIds = board.tasks.map((t) => t && t.id).filter(Boolean);
  const diskIds = (parsed && Array.isArray(parsed.tasks) ? parsed.tasks : []).map((t) => t && t.id).filter(Boolean);
  const missing = boardIds.filter((id) => !diskIds.includes(id));
  check('the state file on disk holds every task the in-memory board holds',
    boardIds.length > 0 && missing.length === 0,
    `board holds ${boardIds.length} task(s), missing on disk: ${missing.join(', ') || 'none'}`);

  const MERGE_COLLECTIONS = ['projects', 'sprints', 'tasks', 'escalations', 'decisions', 'standups', 'activity', 'lessons'];
  const notArrays = MERGE_COLLECTIONS.filter((key) => !parsed || !Array.isArray(parsed[key]));
  check('every collection in MERGE_TARGETS is on disk as an array', notArrays.length === 0,
    notArrays.length === 0 ? `${MERGE_COLLECTIONS.length} collections: ${MERGE_COLLECTIONS.join(', ')}`
      : `not an array on disk: ${notArrays.join(', ')}`);

  const sessions = parsed ? parsed.agentSessions : undefined;
  check('the agentSessions map in MERGE_TARGETS is on disk as an object',
    !!sessions && typeof sessions === 'object' && !Array.isArray(sessions)
      && Object.prototype.hasOwnProperty.call(sessions, 'qa'),
    `agentSessions on disk is ${sessions === undefined ? 'absent' : (Array.isArray(sessions) ? 'an array' : typeof sessions)}`);
}

console.log('--- a successful save writes the whole board and leaves nothing behind ---');
{
  const ok = agency.save();
  check('a successful save reports success', ok === true, `save() returned ${ok}`);
  check('a successful save leaves no tmp path behind', !fs.existsSync(TMP), TMP);
  const raw = fs.readFileSync(FILE, 'utf8');
  check('the state file is not empty after a successful save', raw.length > 0, `${raw.length} bytes`);
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
  check('the state file is complete parseable JSON after a successful save', !!parsed,
    'the file does not parse');
  const board = agency.load();
  check('the file on disk is the board the office holds',
    !!parsed && JSON.stringify(parsed) === JSON.stringify(board),
    `file ${raw.length} bytes, board ${JSON.stringify(board).length} bytes`);
}

console.log('--- a write that cannot succeed leaves the previous state file intact ---');
{
  // The write is forced to fail: the tmp path is a DIRECTORY, so writing the
  // tmp file fails with EISDIR before a single byte of the board is written.
  const before = fs.readFileSync(FILE, 'utf8');
  const beforeIds = JSON.parse(before).tasks.map((t) => t.id);
  fs.mkdirSync(TMP, { recursive: true });
  let created = null;
  try {
    created = agency.createTask({
      title: 'booked while the state file cannot be written',
      phase: 'Development',
      role: 'software_engineer',
      estimateHours: 1,
    });
  } finally {
    // A directory cannot be unlinked, so the office cannot remove this one:
    // the harness cleans up after itself.
    fs.rmSync(TMP, { recursive: true, force: true });
  }
  check('the office survives a write that cannot succeed', !!created && !!created.id,
    JSON.stringify(created && created.id));

  const after = fs.readFileSync(FILE, 'utf8');
  check('the previous state file is intact after a failed write', after === before,
    `file is ${after.length} bytes, was ${before.length}`);
  let parsedAfter = null;
  try { parsedAfter = JSON.parse(after); } catch (e) { parsedAfter = null; }
  check('the previous state file still parses after a failed write', !!parsedAfter,
    'the file does not parse');
  const keptIds = parsedAfter ? parsedAfter.tasks.map((t) => t.id) : [];
  const kept = beforeIds.filter((id) => keptIds.includes(id));
  check('the previous state file still holds the earlier task',
    beforeIds.length > 0 && kept.length === beforeIds.length,
    `kept ${kept.length} of ${beforeIds.length} task(s)`);
  check('the task from the failed write is not on disk',
    !keptIds.includes(created && created.id),
    `the failed task is on disk: ${keptIds.includes(created && created.id)}`);

  const board = agency.state();
  check('the board still loads after a failed write',
    Array.isArray(board.tasks) && board.tasks.length > 0,
    `${board.tasks.length} task(s)`);
  check('the board still holds the earlier task after a failed write',
    beforeIds.every((id) => board.tasks.some((t) => t.id === id)),
    `${beforeIds.length} earlier task(s) expected`);

  // The office recovers: with the tmp path free again, the next save writes
  // the board out, including the task the failed write could not store.
  const ok = agency.save();
  check('the office saves again once the write can succeed', ok === true, `save() returned ${ok}`);
  const recovered = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  check('the task from the failed write is on disk after a successful save',
    recovered.tasks.some((t) => t.id === created.id),
    `${recovered.tasks.length} task(s) on disk`);
  check('a successful save after a failed one leaves no tmp path behind', !fs.existsSync(TMP), TMP);
}

console.log('--- an unreadable state file is kept aside, never overwritten ---');
{
  // The state file is the only copy of the board, its deliverables and its
  // gates. A file this process cannot parse — a truncated write, a half file
  // — must not be seeded over: the office moves it aside first and keeps
  // working on a fresh board beside it. A child process is used because the
  // seeding path only runs when this process holds no state at all.
  const CASE_DIR = path.join(STATE, 'unreadable-case');
  fs.rmSync(CASE_DIR, { recursive: true, force: true });
  fs.mkdirSync(CASE_DIR, { recursive: true, mode: 0o700 });
  const CASE_FILE = path.join(CASE_DIR, 'agency.json');
  const broken = '{"projects": [ {"id": "proj_truncated", "goal": "cut off';
  fs.writeFileSync(CASE_FILE, broken);

  const child = execFileSync(process.execPath, ['-e', `
const fs = require('fs');
const agency = require(${JSON.stringify(path.join(ROOT, 'agency.js'))});
const board = agency.state();
process.stdout.write(JSON.stringify({
  tasks: Array.isArray(board.tasks) ? board.tasks.length : -1,
  files: fs.readdirSync(${JSON.stringify(CASE_DIR)}).sort(),
}));
`], {
    env: { ...process.env, AGENCY_STATE_DIR: CASE_DIR },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const out = JSON.parse(child);

  check('the office opens a board even when the state file cannot be read',
    out.tasks > 0, `${out.tasks} task(s)`);
  const kept = out.files.find((f) => /^agency\.corrupt-.*\.json$/.test(f));
  check('the unreadable state file was kept aside under another name',
    !!kept, out.files.join(', '));
  check('the bytes of the unreadable state file are still readable',
    !!kept && fs.readFileSync(path.join(CASE_DIR, kept), 'utf8') === broken,
    kept || 'no quarantined file');
  check('the office wrote its own state file beside the kept one',
    out.files.includes('agency.json'), out.files.join(', '));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
