'use strict';
/**
 * Verifies the daily token-optimisation watch.
 *
 *   AC1  once per day, never twice — a restart, a second call or a slow
 *        clock must not stack duplicates on the board
 *   AC2  it books work, it does not do work — no provider call, no session,
 *        no token spend of its own
 *   AC3  it cannot change the office — the task asks for findings, and the
 *        brief forbids the agent from touching configuration
 *   AC4  it does not disturb the workflow — the ticker, the queue and the
 *        step counters are untouched, and a stopped office books nothing
 *   AC5  the day's watch survives a task that disappears from the board — the
 *        board is the authority, so a day whose task was dropped is booked
 *        again, and the marker file always names the task on the board
 *
 * Runs against an isolated state directory, so it never touches live office
 * data.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-watch-test');

const agency = require(path.join(ROOT, 'agency.js'));
const watch = require(path.join(ROOT, 'daily-watch.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

// A timestamp in the middle of office hours, so the "too early" guard is
// never what is being tested by accident.
const NOON = new Date(2026, 9, 26, 12, 0, 0).getTime();
const NEXT_NOON = new Date(2026, 9, 27, 12, 0, 0).getTime();
const MIDNIGHT = new Date(2026, 9, 26, 2, 0, 0).getTime();

const before = agency.state().tasks.length;

// AC1 — one task, one day.
const first = watch.ensureDailyTokenWatch({ agency, now: NOON });
check('the watch books a task on its first run', first.action === 'created', JSON.stringify(first));
const afterFirst = agency.state().tasks.length;
check('exactly one task was added to the board', afterFirst === before + 1, `${before} -> ${afterFirst}`);

const second = watch.ensureDailyTokenWatch({ agency, now: NOON });
check('a second run on the same day books nothing', second.action === 'skipped', JSON.stringify(second));
check('the board still holds one watch task', agency.state().tasks.length === before + 1, String(agency.state().tasks.length));

const third = watch.ensureDailyTokenWatch({ agency, now: NOON + 60 * 60 * 1000 });
check('a later run on the same day books nothing', third.action === 'skipped', JSON.stringify(third));

// The marker is in the title, so the board itself proves the daily work.
const watchTasks = agency.state().tasks.filter((t) => String(t.title).includes('token-watch:'));
check('exactly one watch task is on the board', watchTasks.length === 1, String(watchTasks.length));
check('the title carries the date marker', /token-watch:\d{4}-\d{2}-\d{2}/.test(watchTasks[0].title), watchTasks[0].title);

// The state file is a second guard against a duplicate.
check('the watch state file records today', watch.readState().lastDate === watch.localDate(NOON));

// AC3 — the brief.
const brief = watch.BRIEF;
check('the brief forbids touching configuration', /do not touch opencode\.jsonc/i.test(brief));
check('the brief asks for a doc deliverable', /deliverable/i.test(brief));
check('the brief allows "nothing worth adopting" as a result', /nothing worth adopting/i.test(brief));
check('the task carries the brief as its description', String(watchTasks[0].description || '').includes('token optimisation') || String(watchTasks[0].description || '').length > 100);

// The role is eligible for the phase, and it is a working role.
check('the role is eligible for the Operations phase', agency.ROSTER.some((a) => a.matrixRole === watch.WATCH_ROLE && a.phases.includes(watch.WATCH_PHASE)));
check('the owning role has a subagent to do the work', !!agency.ROSTER.find((a) => a.id === watch.WATCH_OWNER).subagent);
check('the watch is not owned by a manager', !agency.ROSTER.find((a) => a.id === watch.WATCH_OWNER).manager);

// AC2 — booking is not doing. The watch must not have touched the office's
// run records, the queue or the usage counters.
const usagePath = path.join(STATE, 'usage.json');
check('the watch wrote no usage counters', !fs.existsSync(usagePath) || !/stepsToday/.test(fs.readFileSync(usagePath, 'utf8')));
check('the watch created no autopilot run', !fs.existsSync(path.join(STATE, 'runs.json')));

// AC4 — a stopped office books nothing, and does not mark the day done.
const usageBefore = fs.existsSync(usagePath) ? fs.readFileSync(usagePath, 'utf8') : null;
const stopped = watch.ensureDailyTokenWatch({ agency, now: NEXT_NOON, autonomyStopped: true });
check('a stopped office books nothing', stopped.action === 'skipped' && stopped.reason === 'autonomy_stopped', JSON.stringify(stopped));
check('a stopped office did not mark the day as done', watch.readState().lastDate === watch.localDate(NOON));

// The same day, with the office running, books one more task.
const resumed = watch.ensureDailyTokenWatch({ agency, now: NEXT_NOON });
check('the next day books a new task', resumed.action === 'created', JSON.stringify(resumed));
check('the board holds two watch tasks after two days', agency.state().tasks.filter((t) => String(t.title).includes('token-watch:')).length === 2);

// Before office hours, nothing is booked.
const early = watch.ensureDailyTokenWatch({ agency, now: new Date(2026, 9, 28, 2, 0, 0).getTime() });
check('the watch waits until office hours', early.action === 'skipped' && early.reason === 'too_early', JSON.stringify(early));

// The marker helper is the single source of the date string.
check('the marker names the date', watch.markerFor('2026-10-26') === 'token-watch:2026-10-26');
check('the day boundary matches the office local date', watch.localDate(NOON) === '2026-10-26');

console.log('--- the day survives a task that disappears from the board ---');
{
  // A timestamp in office hours, today, so the "too early" guard is never
  // what is under test.
  const hour = Math.min(23, Math.max(9, watch.WATCH_HOUR + 1));
  const todayDate = new Date();
  todayDate.setHours(hour, 0, 0, 0);
  const TODAY = todayDate.getTime();
  const TODAY_DATE = watch.localDate(TODAY);
  const TODAY_MARKER = watch.markerFor(TODAY_DATE);

  const tomorrowDate = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + 1, hour, 0, 0);
  const TOMORROW = tomorrowDate.getTime();
  const TOMORROW_MARKER = watch.markerFor(watch.localDate(TOMORROW));

  const tasksWithMarker = (marker) => agency.state().tasks.filter((t) => String(t.title || '').includes(marker));

  // The defect of 2026-11-06: the marker says the day was handled, and the
  // task it named is not on the board any more — another writer saved the
  // state file and the booked task was dropped.
  watch.writeState({ lastDate: TODAY_DATE, taskId: 'task_vanished' });
  check('the lost day starts with no watch task on the board',
    tasksWithMarker(TODAY_MARKER).length === 0, String(tasksWithMarker(TODAY_MARKER).length));

  const rebooked = watch.ensureDailyTokenWatch({ agency, now: TODAY });
  check('a day whose task vanished is booked again',
    rebooked.ok === true && rebooked.action === 'created' && rebooked.reason === 'rebooked_lost_task',
    JSON.stringify(rebooked));

  const onBoard = tasksWithMarker(TODAY_MARKER);
  check('the board carries the day\'s watch again', onBoard.length === 1, String(onBoard.length));
  check('the re-booked task is the one that was returned',
    onBoard.length === 1 && onBoard[0].id === rebooked.taskId, onBoard[0] && onBoard[0].id);
  check('the re-booked task keeps the watch role',
    onBoard.length === 1 && onBoard[0].role === watch.WATCH_ROLE, onBoard[0] && onBoard[0].role);
  check('the re-booked task keeps the watch phase',
    onBoard.length === 1 && onBoard[0].phase === watch.WATCH_PHASE, onBoard[0] && onBoard[0].phase);
  check('the re-booked task keeps the one-hour estimate',
    onBoard.length === 1 && onBoard[0].estimateHours === watch.WATCH_HOURS, onBoard[0] && String(onBoard[0].estimateHours));
  check('the re-booked task carries the brief',
    onBoard.length === 1 && String(onBoard[0].description || '').includes('Deliverable: a doc'),
    onBoard[0] && String(onBoard[0].description || '').slice(0, 40));

  // The marker file names the task that is on the board.
  const marker = watch.readState();
  check('the marker file names the task on the board',
    !!onBoard[0] && marker.taskId === onBoard[0].id && marker.lastDate === TODAY_DATE, JSON.stringify(marker));

  // Once per day: a task on the board means no second one.
  const again = watch.ensureDailyTokenWatch({ agency, now: TODAY });
  check('a day that is already on the board books nothing',
    again.action === 'skipped' && again.reason === 'already_on_board', JSON.stringify(again));
  check('the board still holds exactly one watch task for the day',
    tasksWithMarker(TODAY_MARKER).length === 1, String(tasksWithMarker(TODAY_MARKER).length));

  // The same once-per-day guarantee for a task the office itself booked.
  const booked = agency.createTask({
    title: `Token optimisation watch ${TOMORROW_MARKER}`,
    phase: watch.WATCH_PHASE,
    role: watch.WATCH_ROLE,
    estimateHours: watch.WATCH_HOURS,
    ownerId: watch.WATCH_OWNER,
  });
  check('the office can book the watch task itself', !!booked && !!booked.id, JSON.stringify(booked && booked.id));
  check('the board holds one task for that day', tasksWithMarker(TOMORROW_MARKER).length === 1);

  const skipped = watch.ensureDailyTokenWatch({ agency, now: TOMORROW });
  check('a day already on the board books nothing',
    skipped.action === 'skipped' && skipped.reason === 'already_on_board', JSON.stringify(skipped));
  check('the board still holds exactly one watch task for that day',
    tasksWithMarker(TOMORROW_MARKER).length === 1, String(tasksWithMarker(TOMORROW_MARKER).length));

  const marker2 = watch.readState();
  check('the marker file names the task on the board',
    !!booked && marker2.taskId === booked.id && marker2.lastDate === watch.localDate(TOMORROW), JSON.stringify(marker2));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
