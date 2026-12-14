'use strict';
/**
 * Verifies the autonomy step budget — the office's own throttle.
 *
 * The loop went dead because the daily cap counted every consumer of the step
 * budget: the queue drain spent the ticker's allowance, so the ticker was
 * refused from then on and the reason was computed and thrown away. Three
 * things must hold:
 *   1. the daily cap governs the ticker only — the queue drain cannot spend it
 *   2. the counter never passes the cap, even when ticks race for the last step
 *   3. every refusal says which limit refused it, and the reasons stay apart
 *
 * The office server is loaded as a module (no timers, no listener) against an
 * isolated state directory, so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/autonomy-test node tools/autonomy_budget_test.js
 */
const fs = require('fs');
const path = require('path');

// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/autonomy-test');

const office = require(path.join(__dirname, '..', 'server.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

const CFG = { enabled: true, stopped: false, maxStepsPerDay: 20, maxTicksPerHour: 4 };

/** A usage record as the office keeps it. */
function freshUsage() {
  return {
    date: '2026-10-25',
    stepsToday: 0,
    queuedStepsToday: 0,
    tickTimestamps: [],
    queuedTickTimestamps: [],
    lastTickAt: 0,
    refusals: {},
    refusalLog: [],
    lastRefusal: null,
  };
}

(async () => {
  console.log('--- the daily cap governs the ticker only ---');
  {
    const usage = freshUsage();
    for (let i = 0; i < 50; i++) office.claimAutonomyStep(usage, 'queue', CFG);
    check('the queue drain takes its own steps', usage.queuedStepsToday === 50, `queued=${usage.queuedStepsToday}`);
    check('the queue drain does not touch the ticker\'s counter', usage.stepsToday === 0, `steps=${usage.stepsToday}`);

    const claim = office.claimAutonomyStep(usage, 'ticker', CFG);
    check('the ticker is still allowed after the queue drain spent 50 steps', claim.allowed === true, JSON.stringify(claim));
    check('the ticker spends from its own counter', usage.stepsToday === 1 && usage.queuedStepsToday === 50,
      `steps=${usage.stepsToday} queued=${usage.queuedStepsToday}`);

    for (let i = 0; i < 30; i++) office.claimAutonomyStep(usage, 'ticker', CFG);
    check('the ticker stops at its own cap', usage.stepsToday === CFG.maxStepsPerDay, `steps=${usage.stepsToday}`);
    check('the queue drain is not blocked by the ticker\'s cap',
      office.claimAutonomyStep(usage, 'queue', CFG).allowed === true);
    check('the queue drain is not blocked by the ticker\'s hourly window', (() => {
      usage.tickTimestamps = [Date.now(), Date.now(), Date.now(), Date.now()];
      return office.autonomyBudget(usage, 'queue', CFG).allowed === true;
    })());
  }

  console.log('--- the cap holds when ticks race ---');
  {
    const usage = freshUsage();
    // 30 ticks start at once. Each claims its step before it waits, so the
    // claim is the race: no two ticks can take the last step.
    const tick = async (i) => {
      const claim = office.claimAutonomyStep(usage, 'ticker', CFG);
      if (!claim.allowed) return { ok: false, reason: claim.reason };
      await new Promise((r) => setTimeout(r, i % 3));
      return { ok: true };
    };
    const results = await Promise.all(Array.from({ length: 30 }, (_, i) => tick(i)));
    const served = results.filter((r) => r.ok).length;
    check('exactly the cap is served', served === CFG.maxStepsPerDay, `served=${served}`);
    check('the counter never passes the cap', usage.stepsToday <= CFG.maxStepsPerDay, `steps=${usage.stepsToday}`);
    check('the counter is exactly the cap', usage.stepsToday === CFG.maxStepsPerDay, `steps=${usage.stepsToday}`);
    check('the refused ticks say why', results.filter((r) => !r.ok).every((r) => r.reason === 'daily_steps_cap'),
      JSON.stringify(results.filter((r) => !r.ok).map((r) => r.reason)));
  }

  console.log('--- a claim that never fires is given back ---');
  {
    const usage = freshUsage();
    office.claimAutonomyStep(usage, 'ticker', CFG);
    check('the claim is counted', usage.stepsToday === 1, `steps=${usage.stepsToday}`);
    office.releaseAutonomyStep(usage, 'ticker');
    check('a released claim is not charged', usage.stepsToday === 0, `steps=${usage.stepsToday}`);
    check('the ticker can take the step again', office.claimAutonomyStep(usage, 'ticker', CFG).allowed === true);
  }

  console.log('--- every refusal says which limit refused it ---');
  {
    const usage = freshUsage();
    const stopped = office.autonomyBudget(usage, 'ticker', Object.assign({}, CFG, { stopped: true }));
    check('a stopped office is refused with kill_switch',
      stopped.allowed === false && stopped.reason === 'kill_switch', JSON.stringify(stopped));
    const disabled = office.autonomyBudget(usage, 'ticker', Object.assign({}, CFG, { enabled: false }));
    check('a disabled office is refused with disabled',
      disabled.allowed === false && disabled.reason === 'disabled', JSON.stringify(disabled));
    usage.stepsToday = CFG.maxStepsPerDay;
    const daily = office.autonomyBudget(usage, 'ticker', CFG);
    check('the daily cap is refused with daily_steps_cap',
      daily.allowed === false && daily.reason === 'daily_steps_cap', JSON.stringify(daily));
    check('the daily refusal names the limit, its value and the cap',
      !!daily.limit && daily.limit.name === 'stepsToday'
      && daily.limit.value === CFG.maxStepsPerDay && daily.limit.max === CFG.maxStepsPerDay,
      JSON.stringify(daily.limit));
    usage.stepsToday = 0;
    usage.tickTimestamps = [Date.now(), Date.now(), Date.now(), Date.now()];
    const hourly = office.autonomyBudget(usage, 'ticker', CFG);
    check('the hourly cap is refused with hourly_tick_cap',
      hourly.allowed === false && hourly.reason === 'hourly_tick_cap', JSON.stringify(hourly));
    check('the hourly refusal names the limit, its value and the cap',
      !!hourly.limit && hourly.limit.name === 'ticksLastHour'
      && hourly.limit.value === CFG.maxTicksPerHour && hourly.limit.max === CFG.maxTicksPerHour,
      JSON.stringify(hourly.limit));
  }

  console.log('--- the hourly rate cap binds the free-model tick too ---');
  {
    // The office ran every tick on a free model. A free model spends no
    // tokens, so it skips the step claim — but it must not escape the
    // published tick rate, or the status endpoint reports a limit that is
    // never enforced on the path the office actually runs.
    const usage = freshUsage();
    for (let i = 0; i < CFG.maxTicksPerHour; i++) {
      usage.tickTimestamps.push(Date.now());
    }
    const free = office.autonomyTickAllowed(usage, 'ticker', true, CFG);
    check('a free-model tick is refused once the hour is full',
      free.allowed === false && free.reason === 'hourly_tick_cap', JSON.stringify(free));
    check('the free-model refusal names the limit and the cap',
      !!free.limit && free.limit.name === 'ticksLastHour' && free.limit.max === CFG.maxTicksPerHour,
      JSON.stringify(free.limit));
    check('a refused free-model tick takes no step', usage.stepsToday === 0, `steps=${usage.stepsToday}`);

    const paid = office.autonomyTickAllowed(usage, 'ticker', false, CFG);
    check('a paid-model tick is refused on the same hour', paid.allowed === false && paid.reason === 'hourly_tick_cap',
      JSON.stringify(paid));

    // Below the cap a free tick runs and still spends no step.
    const open = freshUsage();
    const allowed = office.autonomyTickAllowed(open, 'ticker', true, CFG);
    check('a free-model tick below the cap is allowed', allowed.allowed === true, JSON.stringify(allowed));
    check('a free-model tick spends no step', open.stepsToday === 0, `steps=${open.stepsToday}`);

    // The kill switch binds the free route too: spending no tokens does not
    // make the owner's stop advisory.
    const stoppedFree = office.autonomyTickAllowed(freshUsage(), 'ticker', true, Object.assign({}, CFG, { stopped: true }));
    check('a stopped office refuses a free-model tick',
      stoppedFree.allowed === false && stoppedFree.reason === 'kill_switch', JSON.stringify(stoppedFree));

    const paidOpen = office.autonomyTickAllowed(freshUsage(), 'ticker', false, CFG);
    check('a paid-model tick below the cap takes a step', paidOpen.allowed === true && paidOpen.claimed === true,
      JSON.stringify(paidOpen));

    // The queue drain is exempt: it replays work that was already queued.
    const queued = freshUsage();
    for (let i = 0; i < CFG.maxTicksPerHour; i++) queued.tickTimestamps.push(Date.now());
    const drained = office.autonomyTickAllowed(queued, 'queue', true, CFG);
    check('the queue drain is exempt from the rate cap', drained.allowed === true, JSON.stringify(drained));

    // The window is pruned, so the counter stays an hour wide on disk.
    const aged = freshUsage();
    aged.tickTimestamps = [1, 2, 3, Date.now()];
    const pruned = office.hourlyTickCap(aged, CFG);
    check('ticks older than an hour leave the window', pruned.allowed === true && aged.tickTimestamps.length === 1,
      `len=${aged.tickTimestamps.length}`);
  }

  console.log('--- the refusal record tells them apart ---');
  {
    const usage = freshUsage();
    const reasons = ['daily_steps_cap', 'hourly_tick_cap', 'kill_switch', 'disabled'];
    for (const reason of reasons) office.recordAutonomyRefusal(usage, reason, 'ticker');
    check('each reason is counted on its own', reasons.every((r) => usage.refusals[r] === 1), JSON.stringify(usage.refusals));
    check('the log keeps the reasons apart', new Set(usage.refusalLog.map((r) => r.reason)).size === reasons.length,
      JSON.stringify(usage.refusalLog.map((r) => r.reason)));
    check('the last refusal is the last one recorded', usage.lastRefusal.reason === 'disabled', JSON.stringify(usage.lastRefusal));
    check('the log records who was refused', usage.refusalLog.every((r) => r.consumer === 'ticker'));
    check('the log records when', usage.refusalLog.every((r) => Number.isFinite(r.at)));

    for (let i = 0; i < 100; i++) office.recordAutonomyRefusal(usage, 'daily_steps_cap', 'queue');
    check('the log does not grow without bound', usage.refusalLog.length <= 50, `len=${usage.refusalLog.length}`);
    check('the count keeps every refusal', usage.refusals.daily_steps_cap === 101, `count=${usage.refusals.daily_steps_cap || usage.refusals.daily_steps_cap}`);
    check('the queue consumer is logged as the queue', usage.refusalLog[usage.refusalLog.length - 1].consumer === 'queue');

    // A refusal says which limit refused it, what it stood at and when.
    office.recordAutonomyRefusal(usage, 'daily_steps_cap', 'ticker', { name: 'stepsToday', value: CFG.maxStepsPerDay, max: CFG.maxStepsPerDay });
    check('the refusal carries the limit, its value and the cap',
      !!usage.lastRefusal.limit && usage.lastRefusal.limit.name === 'stepsToday'
      && usage.lastRefusal.limit.value === CFG.maxStepsPerDay && usage.lastRefusal.limit.max === CFG.maxStepsPerDay,
      JSON.stringify(usage.lastRefusal));
    check('the log keeps the limit with the reason', usage.refusalLog[usage.refusalLog.length - 1].limit.name === 'stepsToday');
    check('the refusal says when it happened', Number.isFinite(usage.lastRefusal.at));
  }

  console.log('--- a record from before the split is not charged to the ticker ---');
  {
    const legacy = { date: '2026-10-25', stepsToday: 22, tickTimestamps: [1, 2, 3], lastTickAt: 3 };
    const migrated = office.migrateAutonomyUsage(legacy);
    check('the legacy total is kept for the record', migrated.legacyStepsToday === 22, `legacy=${migrated.legacyStepsToday}`);
    check('the legacy total is not charged to the ticker', migrated.stepsToday === 0, `steps=${migrated.stepsToday}`);
    check('the queue counter starts empty', migrated.queuedStepsToday === 0, `queued=${migrated.queuedStepsToday}`);
    check('a migrated record is not migrated twice', office.migrateAutonomyUsage(migrated).legacyStepsToday === 22);
    check('a record that already has both counters is left alone', (() => {
      const split = { date: '2026-10-25', stepsToday: 3, queuedStepsToday: 4 };
      const kept = office.migrateAutonomyUsage(split);
      return kept.stepsToday === 3 && kept.queuedStepsToday === 4 && !Number.isFinite(kept.legacyStepsToday);
    })());
  }

  console.log('--- the token budget does not refuse a tick that has spent nothing ---');
  {
    const BUDGET = 34_000_000;
    const ROLE_BUDGET = 2_000_000;

    // No role spend recorded yet: the empty set must not read as "all roles
    // are exhausted". This case refused every tick while the office was idle.
    const idle = office.tokenBudgetDecision({ spentToday: 0, budget: BUDGET, roleSpend: {}, roleBudget: ROLE_BUDGET });
    check('an idle office with no role spend is allowed to tick', idle.allowed === true, JSON.stringify(idle));
    check('an empty role set is not "all roles exhausted"', idle.allRolesExhausted === false);
    check('no role is reported exhausted when none has spent', idle.exhaustedRoles.length === 0);

    const spent = office.tokenBudgetDecision({ spentToday: 10, budget: BUDGET, roleSpend: { software_engineer: 10 }, roleBudget: ROLE_BUDGET });
    check('a role with spend is still allowed to tick', spent.allowed === true, JSON.stringify(spent));

    const over = office.tokenBudgetDecision({ spentToday: BUDGET + 1, budget: BUDGET, roleSpend: {}, roleBudget: ROLE_BUDGET });
    check('the daily token budget still refuses a tick that spent too much', over.allowed === false);
    check('the daily token budget is the reason, not the roles', over.allRolesExhausted === false);

    const oneLeft = office.tokenBudgetDecision({ spentToday: 0, budget: BUDGET, roleSpend: { software_engineer: ROLE_BUDGET, ai_engineer: 5 }, roleBudget: ROLE_BUDGET });
    check('one exhausted role out of two does not stop the office', oneLeft.allowed === true, JSON.stringify(oneLeft));
    check('the exhausted role is named', oneLeft.exhaustedRoles.length === 1 && oneLeft.exhaustedRoles[0] === 'software_engineer');

    const allGone = office.tokenBudgetDecision({ spentToday: 0, budget: BUDGET, roleSpend: { software_engineer: ROLE_BUDGET, ai_engineer: ROLE_BUDGET }, roleBudget: ROLE_BUDGET });
    check('every role exhausted stops the office', allGone.allowed === false);
    check('every exhausted role is named', allGone.exhaustedRoles.length === 2);
    check('"all roles exhausted" is what stopped it', allGone.allRolesExhausted === true);
  }

  console.log('--- a single exhausted role does not freeze the office ---');
  {
    const BUDGET = 34_000_000;
    const ROLE_BUDGET = 2_000_000;

    const oneOverOneUnder = office.tokenBudgetDecision({ spentToday: 0, budget: BUDGET, roleSpend: { software_engineer: ROLE_BUDGET, ai_engineer: 5 }, roleBudget: ROLE_BUDGET });
    check('(a) one role over + one role under -> tick allowed', oneOverOneUnder.allowed === true, JSON.stringify(oneOverOneUnder));

    const allOver = office.tokenBudgetDecision({ spentToday: 0, budget: BUDGET, roleSpend: { software_engineer: ROLE_BUDGET, ai_engineer: ROLE_BUDGET }, roleBudget: ROLE_BUDGET });
    check('(b) every role with recorded spend over budget -> refused', allOver.allowed === false, JSON.stringify(allOver));

    const none = office.tokenBudgetDecision({ spentToday: 0, budget: BUDGET, roleSpend: {}, roleBudget: ROLE_BUDGET });
    check('(c) no role with recorded spend -> allowed', none.allowed === true, JSON.stringify(none));

    const single = office.tokenBudgetDecision({ spentToday: 0, budget: BUDGET, roleSpend: { software_engineer: ROLE_BUDGET }, roleBudget: ROLE_BUDGET });
    check('a single exhausted role does not freeze the office', single.allowed === true, JSON.stringify(single));
  }

  console.log('--- a liveness check measures silence, not age ---');
  {
    const NOW = 1_700_000_000_000;
    const DEADLINE = 5 * 60 * 1000;
    const lastActivityAt = office.lastActivityAt;
    const isSilentSince = office.isSilentSince;
    const ownsRule = typeof lastActivityAt === 'function' && typeof isSilentSince === 'function';
    check('the office owns the silence rule', ownsRule);
    if (ownsRule) {
      const moving = lastActivityAt({ time: { created: NOW - 3_600_000, updated: NOW - 1000 } });
      const stopped = lastActivityAt({ time: { created: NOW - 3_600_000, updated: NOW - 3_600_000 } });
      check('activity wins over age', moving === NOW - 1000, String(moving));
      check('an old run that is still moving is not silent', isSilentSince(moving, NOW, DEADLINE) === false);
      check('a run that stopped moving is silent', isSilentSince(stopped, NOW, DEADLINE) === true);
      check('a row with no activity falls back to its creation time', lastActivityAt({ time: { created: 42 } }) === 42);
      check('a flat row is read too', lastActivityAt({ updated: 7, created: 1 }) === 7);
      check('a run that could not be read is never interrupted', isSilentSince(lastActivityAt(null), NOW, DEADLINE) === false);
    }
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
})();
