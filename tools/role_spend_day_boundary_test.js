'use strict';
/**
 * role_spend_day_boundary_test.js — a day's per-role token spend belongs to
 * the day it was measured on.
 *
 * The office records what each role has spent today in a map that carries no
 * day stamp (`agency.js` `roleTokenUsage`). After local midnight that map
 * still holds yesterday's spend: `roleTokenState` reports it as today's, the
 * per-role cap reads exhausted, and `assignTask` blocks the role's work with
 * reason `role_token_budget_exhausted` and escalates to the owner — until
 * the first successful collection of the new day, or for as long as the
 * collections keep failing.
 *
 * The contract this file fixes:
 *
 *   1. `setRoleTokenUsage(map, day)` stores the day the measurement was made
 *      on. A measurement names its period.
 *   2. `roleTokenState(role, today)` reports `used` for `today` only — zero
 *      when the stored figure belongs to another day, names no day, or when
 *      the caller names no day — and says which day it measured
 *      (`measuredDay`) and whether that figure is stale (`stale`).
 *   3. `exhausted` is true only for a figure that belongs to `today`.
 *   4. `workload(today)` names the measurement's day (`tokenDay`) and
 *      whether it is stale (`tokenStale`) for every role.
 *   5. `assignTask(taskId, agentId, caller, { today })` enforces only a
 *      same-day measurement: yesterday's spend does not block today's work,
 *      and today's spend still does.
 *   6. `server.js` names the day it measured on and passes that day to every
 *      read and to every assignment. (Source contract, not a runtime
 *      observation: the office has no clock seam, so the wiring is read from
 *      the source.)
 *
 * Runs against an isolated state directory, so it never touches live office
 * data.
 *   node tools/role_spend_day_boundary_test.js
 */
const fs = require('fs');
const path = require('path');

const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-role-day-test');

const agency = require(path.join(__dirname, '..', 'agency.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

// The two local days the measurement is played against. The office's day
// comes from `server.js` `localDate()`; the harness names the days itself,
// because what is under test is the boundary, not the clock.
const TODAY = '2026-03-05';
const EARLIER = '2026-03-04';
const CAP = agency.getRoleTokenBudget();
const OVER_CAP = CAP + 1;
const SPEND = 1000;
const ROLE = 'software_engineer';

console.log('--- the measurement carries the day it was made on ---');
{
  agency.setRoleTokenUsage({ [ROLE]: SPEND }, TODAY);

  const same = agency.roleTokenState(ROLE, TODAY);
  check('a same-day measurement is reported as today\'s spend',
    same.used === SPEND, `used ${same.used}, expected ${SPEND}`);
  check('a same-day measurement names its day',
    same.measuredDay === TODAY, `measuredDay ${JSON.stringify(same.measuredDay)}`);
  check('a same-day measurement is not stale',
    same.stale === false, `stale ${JSON.stringify(same.stale)}`);
  check('a same-day measurement is not exhausted below the cap',
    same.exhausted === false, `exhausted ${JSON.stringify(same.exhausted)}`);

  const other = agency.roleTokenState(ROLE, EARLIER);
  check('another day\'s spend is not reported as that day\'s spend',
    other.used === 0, `used ${other.used}, expected 0`);
  check('another day\'s spend still names the day it was measured on',
    other.measuredDay === TODAY, `measuredDay ${JSON.stringify(other.measuredDay)}`);
  check('another day\'s spend is stale',
    other.stale === true, `stale ${JSON.stringify(other.stale)}`);
  check('another day\'s spend does not exhaust the cap',
    other.exhausted === false, `exhausted ${JSON.stringify(other.exhausted)}`);
}

console.log('--- a figure that names no day is enforced against no day ---');
{
  agency.setRoleTokenUsage({ [ROLE]: OVER_CAP });
  const undated = agency.roleTokenState(ROLE, TODAY);
  check('an undated figure is not reported as today\'s spend',
    undated.used === 0, `used ${undated.used}, expected 0`);
  check('an undated figure names no day',
    undated.measuredDay === null || undated.measuredDay === undefined,
    `measuredDay ${JSON.stringify(undated.measuredDay)}`);
  check('an undated figure is stale',
    undated.stale === true, `stale ${JSON.stringify(undated.stale)}`);
  check('an undated figure does not exhaust the cap',
    undated.exhausted === false, `exhausted ${JSON.stringify(undated.exhausted)}`);

  agency.setRoleTokenUsage({ [ROLE]: OVER_CAP }, TODAY);
  const unnamed = agency.roleTokenState(ROLE);
  check('no named day means no spend is read against a cap',
    unnamed.used === 0, `used ${unnamed.used}, expected 0`);
  check('no named day means the cap is not read as exhausted',
    unnamed.exhausted === false, `exhausted ${JSON.stringify(unnamed.exhausted)}`);
}

console.log('--- a role with no figure is not stale and not exhausted ---');
{
  agency.setRoleTokenUsage({ [ROLE]: SPEND }, TODAY);
  const none = agency.roleTokenState('ai_engineer', TODAY);
  check('a role with no figure has no spend',
    none.used === 0, `used ${none.used}, expected 0`);
  check('a role with no figure names no day',
    none.measuredDay === null || none.measuredDay === undefined,
    `measuredDay ${JSON.stringify(none.measuredDay)}`);
  check('a role with no figure is not stale',
    none.stale === false, `stale ${JSON.stringify(none.stale)}`);
  check('a role with no figure is not exhausted',
    none.exhausted === false, `exhausted ${JSON.stringify(none.exhausted)}`);
}

console.log('--- the workload names the day of every role\'s figure ---');
{
  agency.setRoleTokenUsage({ [ROLE]: SPEND }, TODAY);
  const wl = agency.workload(TODAY);
  const role = wl.find((a) => a.matrixRole === ROLE);
  check('the workload names the day the figure was measured on',
    role && role.tokenDay === TODAY, role && `tokenDay ${JSON.stringify(role.tokenDay)}`);
  check('the workload says a same-day figure is not stale',
    role && role.tokenStale === false, role && `tokenStale ${JSON.stringify(role.tokenStale)}`);
  check('the workload reports the spend of the day it was asked for',
    role && role.tokenToday === SPEND, role && `tokenToday ${role.tokenToday}`);
  check('the workload carries the cap',
    role && role.tokenCapacity === CAP, role && `tokenCapacity ${role.tokenCapacity}`);

  agency.setRoleTokenUsage({ [ROLE]: SPEND }, EARLIER);
  const staleWl = agency.workload(TODAY);
  const staleRole = staleWl.find((a) => a.matrixRole === ROLE);
  check('the workload marks another day\'s figure as stale',
    staleRole && staleRole.tokenStale === true, staleRole && `tokenStale ${JSON.stringify(staleRole.tokenStale)}`);
  check('the workload names the day of a stale figure',
    staleRole && staleRole.tokenDay === EARLIER, staleRole && `tokenDay ${JSON.stringify(staleRole.tokenDay)}`);
  check('the workload reports no spend for today from another day\'s figure',
    staleRole && staleRole.tokenToday === 0, staleRole && `tokenToday ${staleRole.tokenToday}`);
  check('the workload does not call a stale figure exhausted',
    staleRole && staleRole.tokenExhausted === false, staleRole && `tokenExhausted ${JSON.stringify(staleRole.tokenExhausted)}`);

  const untouched = staleWl.find((a) => a.matrixRole === 'ai_engineer');
  check('the workload leaves a role with no figure alone',
    untouched && untouched.tokenToday === 0 && untouched.tokenStale === false,
    untouched && `tokenToday ${untouched.tokenToday} tokenStale ${JSON.stringify(untouched.tokenStale)}`);
}

console.log('--- yesterday\'s spend does not block today\'s work ---');
{
  agency.setRoleTokenUsage({ [ROLE]: OVER_CAP }, EARLIER);
  const task = agency.createTask({ title: 'Stale spend', phase: 'Development', role: ROLE, estimateHours: 4 });
  const assigned = agency.assignTask(task.id, undefined, null, { today: TODAY });
  check('a role over its cap on an earlier day is given the work',
    assigned.ok === true, JSON.stringify(assigned));

  const board = agency.state().tasks.find((t) => t.id === task.id);
  check('the task is not blocked',
    board && board.status !== 'blocked', board && `${board.status} :: ${board.blockedReason || ''}`);
  check('no escalation is raised for the stale spend',
    !agency.state().escalations.some((e) => e.taskId === task.id),
    JSON.stringify(agency.state().escalations.filter((e) => e.taskId === task.id)));
}

console.log('--- today\'s spend still blocks today\'s work ---');
{
  agency.setRoleTokenUsage({ [ROLE]: OVER_CAP }, TODAY);
  const task = agency.createTask({ title: 'Today spend', phase: 'Development', role: ROLE, estimateHours: 4 });
  const assigned = agency.assignTask(task.id, undefined, null, { today: TODAY });
  check('a role over its cap today is refused the work',
    assigned.ok === false && assigned.reason === 'role_token_budget_exhausted',
    JSON.stringify(assigned));

  const board = agency.state().tasks.find((t) => t.id === task.id);
  check('the task is blocked with a reason',
    board && board.status === 'blocked' && /token budget exhausted/i.test(board.blockedReason || ''),
    board && `${board.status} :: ${board.blockedReason || ''}`);
  check('the refusal escalates to the owner',
    agency.state().escalations.some((e) => e.taskId === task.id),
    JSON.stringify(agency.state().escalations.filter((e) => e.taskId === task.id)));
}

console.log('--- the server names the day it measured on (source contract) ---');
{
  const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

  // The argument text of every call to `needle` in the source.
  function callArgs(needle) {
    const out = [];
    let at = 0;
    while ((at = src.indexOf(needle, at)) !== -1) {
      const open = src.indexOf('(', at + needle.length);
      if (open === -1) break;
      let depth = 0;
      let i = open;
      for (; i < src.length; i++) {
        if (src[i] === '(') depth++;
        else if (src[i] === ')') { depth--; if (depth === 0) break; }
      }
      out.push(src.slice(open + 1, i));
      at = i;
    }
    return out;
  }
  const namesADay = (args) => /\btoday\b|\blocalDate\b/.test(args);
  // The second argument of a call, or null when the call has only one. The
  // figure is recorded with the day as a second argument, so a call that
  // names no second argument names no day.
  const secondArg = (args) => {
    const parts = args.split(',');
    return parts.length > 1 ? parts.slice(1).join(',').trim() : null;
  };

  const setArgs = callArgs('agency.setRoleTokenUsage');
  check('the server records the per-role figure with the day it measured on',
    setArgs.length > 0 && setArgs.every((a) => {
      const day = secondArg(a);
      return day !== null && namesADay(day);
    }),
    JSON.stringify(setArgs));

  const workloadArgs = callArgs('agency.workload');
  check('the server asks for the workload of a named day',
    workloadArgs.length > 0 && workloadArgs.every((a) => namesADay(a)),
    JSON.stringify(workloadArgs));

  const assignArgs = callArgs('agency.assignTask');
  check('the server assigns work against a named day',
    assignArgs.length > 0 && assignArgs.every((a) => namesADay(a)),
    JSON.stringify(assignArgs));

  const dispatchArgs = callArgs('agency.dispatchBacklog');
  check('the server dispatches the backlog against a named day',
    dispatchArgs.length > 0 && dispatchArgs.every((a) => namesADay(a)),
    JSON.stringify(dispatchArgs));

  const metricsArgs = callArgs('agency.metrics');
  check('the server reports the metrics of a named day',
    metricsArgs.length > 0 && metricsArgs.every((a) => namesADay(a)),
    JSON.stringify(metricsArgs));

  check('the office has one owner of the local day',
    (src.match(/function localDate\b/g) || []).length === 1,
    `localDate definitions: ${(src.match(/function localDate\b/g) || []).length}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
