'use strict';
/**
 * business-intake.js — the standing work of the trading business.
 *
 * The office engine is a project engine: it works the tasks that are on the
 * board. Something has to put the business on that board, every day, without
 * the owner writing a brief. This is that something.
 *
 * It is the same pattern the office already uses for its own daily watch
 * (see daily-watch.js): a marker file records what has been booked, the
 * work is booked through the ordinary create-and-assign path, and the
 * scheduler cannot disturb the workflow it feeds.
 *
 * Four properties matter, and each is tested:
 *   AC1  once per stream per day — a restart, a slow clock or a second tick
 *        never stacks a duplicate on the board
 *   AC2  it books work, it does not do work — no provider call, no session,
 *        no token spend of its own
 *   AC3  it cannot change the office — a stream's brief may not touch
 *        configuration, risk limits or the strategy registry
 *   AC4  it stays inside capacity — the daily hours are sized so a role's
 *        fortnight of booked work fits the capacity that role has
 *
 * The briefs are written for an agent with no memory of yesterday. Each one
 * says what to produce, which commands to run, and where to write it.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');
const clock = require('./business-clock');

const STATE_DIR = process.env.AGENCY_STATE_DIR || path.join(__dirname, 'state');
const MARKER_FILE = path.join(STATE_DIR, 'business-intake.json');

/**
 * The streams.
 *
 * `hours` is the work's budget against the owning role's capacity, not the
 * wall-clock time it will take. The daily set is sized so ten business days
 * fit inside one sprint's capacity for every role it touches.
 */
const STREAMS = [
  {
    id: 'market-scan',
    cadence: 'daily',
    at: 6,
    title: 'Cross-market opportunity scan',
    phase: 'Research',
    role: 'business_enablement',
    ownerId: 'be',
    hours: 1.5,
    brief:
      'Scan the traded universe for opportunities across all four market families ' +
      '(equities, ETFs, indices, FX, crypto spot, crypto perpetuals).\n\n' +
      'Read the cached series with: node market-data.js bars <SYMBOL> 20\n' +
      'and refresh first with: node market-data.js refresh\n\n' +
      'Produce docs/business-reports/scan-<YYYY-MM-DD>.md with, for each market family: the ' +
      'instruments that moved most, the ones whose price sits outside its own recent range, and ' +
      'two sentences on what the move looks like (liquidity, gap, or a catalyst you can evidence). ' +
      'Rank the candidates by interest. Name no trade: this is research, and an idea becomes a ' +
      'thesis in a separate task.',
  },
  {
    id: 'data-refresh',
    cadence: 'daily',
    at: 6,
    title: 'Market data integrity check',
    phase: 'Analysis',
    role: 'data_analyst',
    ownerId: 'da',
    hours: 1,
    brief:
      'Check that the market data the office trades on is sound.\n\n' +
      'Run: node market-data.js refresh\n' +
      'Then check each instrument for: a stale last bar (older than the last closed session), a ' +
      'gap larger than 5% between sessions, a price that has not moved at all for ten sessions, ' +
      'and a currency mismatch between the instrument and its cash value.\n\n' +
      'Write docs/business-reports/data-check-<YYYY-MM-DD>.md listing every instrument that fails, ' +
      'why, and whether it may be traded today. A failed instrument must not be traded. Do not ' +
      'change any configuration to fix what you find: report it.',
  },
  {
    id: 'strategy-research',
    cadence: 'daily',
    at: 6,
    title: 'Strategy research and thesis development',
    phase: 'Thesis',
    role: 'ai_engineer',
    ownerId: 'aie',
    hours: 2,
    brief:
      'Develop one investment thesis for a strategy the office does not run yet.\n\n' +
      'Read the series with: node market-data.js bars <SYMBOL> 300\n' +
      'A starting set of rules is in strategy.js (SIGNALS): trend, momentum, mean_reversion, ' +
      'buy_hold. Read strategy.js before proposing anything.\n\n' +
      'Write docs/business-reports/thesis-<YYYY-MM-DD>.md with: the market family, the instruments, ' +
      'the rule in plain language, the economic reason the rule should work, and the conditions ' +
      'that would prove it wrong. Register it for review with:\n' +
      'node strategy.js upsert <ID> --name "<name>" --market <market> --symbols <A,B> --thesis "<file>"\n' +
      'Do NOT promote it. Promotion is a separate act, taken only after independent validation.',
  },
  {
    id: 'risk-review',
    cadence: 'daily',
    at: 7,
    title: 'Risk and exposure review',
    phase: 'Risk Approval',
    role: 'risk_manager',
    ownerId: 'rm',
    hours: 1,
    brief:
      'Review the live book against the hard limits and report the state of the risk.\n\n' +
      'Read: node risk-engine.js report\n' +
      'The limits are in business-config.js and are enforced in code. Do not change them.\n\n' +
      'Write docs/business-reports/risk-<YYYY-MM-DD>.md with: current exposure by market family, ' +
      'distance to each limit, whether any rule is close to being hit, and anything that looks ' +
      'wrong in the book. If a limit is close, say which order it would block. If the kill switch ' +
      'should be engaged, say so and say why — engaging it is the owner\'s decision.',
  },
  {
    id: 'position-review',
    cadence: 'daily',
    at: 7,
    title: 'Position and portfolio review',
    phase: 'Monitoring',
    role: 'trader_execution',
    ownerId: 'trader',
    hours: 1.5,
    brief:
      'Review the open positions and the execution quality of the day.\n\n' +
      'Read: node portfolio.js account\n' +
      'Write docs/business-reports/positions-<YYYY-MM-DD>.md with: each open position, why it is ' +
      'still held (the thesis it came from), what the cost of holding it is, and any exit ' +
      'condition that has been met. If a thesis has been invalidated, say so plainly — an exit ' +
      'proposal is welcome, but the order is placed only after the risk engine approves it.',
  },
  {
    id: 'reconciliation',
    cadence: 'daily',
    at: 7,
    title: 'Trade, position and cash reconciliation',
    phase: 'Monitoring',
    role: 'finance_operations',
    ownerId: 'fin',
    hours: 1,
    brief:
      'Reconcile the book.\n\n' +
      'Read: node portfolio.js reconcile\n' +
      'Write docs/business-reports/reconciliation-<YYYY-MM-DD>.md with: cash, positions, market ' +
      'value and net asset value, each checked against the last close; every fee and cost charged; ' +
      'and the realised result. If cash, positions and net asset value do not agree, say so and ' +
      'show the difference. A reconciliation that finds a discrepancy is worth more than a clean ' +
      'one that was not checked.',
  },
  {
    id: 'compliance-check',
    cadence: 'daily',
    at: 7,
    title: 'Compliance and policy check',
    phase: 'Promotion',
    role: 'broker_dealer_compliance',
    ownerId: 'bdc',
    hours: 1,
    brief:
      'Check the day\'s activity against the company\'s policy and the recorded decisions.\n\n' +
      'Read: node portfolio.js orders\n' +
      'and the office\'s own rules in docs/agency-decisions.md.\n\n' +
      'Write docs/business-reports/compliance-<YYYY-MM-DD>.md with: every order placed today and ' +
      'whether it was approved, any order that was refused and why, whether any order was made ' +
      'without a promoted strategy behind it, and anything that would need disclosure. The company ' +
      'is an AI research and simulated-trading organisation and is not a licensed broker, adviser ' +
      'or fund manager: check that nothing says otherwise.',
  },
  {
    id: 'digest-commentary',
    cadence: 'daily',
    at: 8,
    title: 'Owner brief: the day in the business',
    phase: 'Review',
    role: 'product_owner_product_manager',
    ownerId: 'po',
    hours: 0.5,
    brief:
      'Write the note that accompanies the daily digest.\n\n' +
      'Read: node business-report.js digest\n' +
      'Write docs/business-reports/brief-<YYYY-MM-DD>.md with four sentences: what happened to the ' +
      'money, what the office learned, what it decided, and what it needs from the owner. No ' +
      'numbers that are not in the digest. No forecast.',
  },

  // ---- weekly --------------------------------------------------------
  {
    id: 'strategy-validation',
    cadence: 'weekly',
    at: 6,
    title: 'Independent validation of candidate strategies',
    phase: 'Validation',
    role: 'quality_assurance',
    ownerId: 'qa',
    hours: 4,
    brief:
      'Independently validate the strategies that are waiting to be checked.\n\n' +
      'Run: node strategy.js list\n' +
      'and for each candidate: node strategy.js evaluate <ID>\n\n' +
      'A candidate passes only if it clears the promotion criteria in strategy.js on the ' +
      'out-of-sample half as well as the whole: sharpe, drawdown, number of round trips, and ' +
      'out-of-sample sharpe. Check the numbers are reproducible from the cached bars.\n\n' +
      'Write docs/business-reports/validation-<YYYY-MM-DD>.md with, for each candidate: the ' +
      'measured metrics, whether it passes or fails and against which criterion, and your ' +
      'verdict. Do NOT promote a strategy: the Product Owner does that, on your verdict.',
  },
  {
    id: 'portfolio-construction',
    cadence: 'weekly',
    at: 6,
    title: 'Portfolio construction and strategy promotion',
    phase: 'Thesis',
    role: 'product_owner_product_manager',
    ownerId: 'po',
    hours: 3,
    brief:
      'Decide what the office should be running next week.\n\n' +
      'Read: node strategy.js list\n' +
      'and the latest validation report in docs/business-reports/.\n\n' +
      'Promote the strategies that were independently validated and pass every criterion:\n' +
      'node strategy.js promote <ID> --validated-by quality_assurance\n' +
      'Retire the ones that have stopped working: node strategy.js retire <ID> --reason "<why>"\n\n' +
      'Write docs/business-reports/construction-<YYYY-MM-DD>.md with: what is now running, what ' +
      'was promoted or retired and on what evidence, and the intended allocation between them. ' +
      'Allocation must respect the limits in business-config.js.',
  },
  {
    id: 'risk-model-review',
    cadence: 'weekly',
    at: 6,
    title: 'Risk model and limit review',
    phase: 'Risk Approval',
    role: 'risk_manager',
    ownerId: 'rm',
    hours: 3,
    brief:
      'Review the risk engine itself, not just today\'s exposure.\n\n' +
      'Read: risk-engine.js and business-config.js.\n\n' +
      'Write docs/business-reports/risk-model-<YYYY-MM-DD>.md with: whether each limit is still the ' +
      'right limit given how the book has behaved, which rule has fired and which has never been ' +
      'tested, and any gap in the controls. Propose changes — do not make them. Changing a limit ' +
      'is the owner\'s decision, and the limits are enforced in code.',
  },
  {
    id: 'execution-plan',
    cadence: 'weekly',
    at: 6,
    title: 'Execution plan for the week',
    phase: 'Execution',
    role: 'trader_execution',
    ownerId: 'trader',
    hours: 3,
    brief:
      'Plan the week\'s trading from the strategies that are promoted.\n\n' +
      'Read: node strategy.js list\n' +
      'and node portfolio.js account\n\n' +
      'Write docs/business-reports/execution-<YYYY-MM-DD>.md with: the trades planned, the ' +
      'instrument, the side, the size as a percentage of net asset value, and the reason. Sizes ' +
      'must fit the limits in business-config.js. State which promoted strategy each trade belongs ' +
      'to: an order without a promoted strategy behind it is refused by the risk engine.',
  },
  {
    id: 'compliance-audit',
    cadence: 'weekly',
    at: 6,
    title: 'Weekly compliance and audit review',
    phase: 'Review',
    role: 'broker_dealer_compliance',
    ownerId: 'bdc',
    hours: 3,
    brief:
      'Audit the week.\n\n' +
      'Read: node portfolio.js orders\n' +
      'and the journals in state/.\n\n' +
      'Write docs/business-reports/audit-<YYYY-MM-DD>.md with: every order, the risk approval it ' +
      'carried, every refusal, every limit that fired, every change to the strategy registry, and ' +
      'anything that cannot be explained from the record. Where the record does not explain ' +
      'something, that is the finding.',
  },
];

// ------------------------------------------------------------------ state

function readMarker() {
  if (!fs.existsSync(MARKER_FILE)) return { booked: {} };
  try {
    const body = JSON.parse(fs.readFileSync(MARKER_FILE, 'utf8'));
    return { booked: body.booked || {}, projectId: body.projectId || null };
  } catch (e) {
    return { booked: {} };
  }
}

function writeMarker(body) {
  const tmp = `${MARKER_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(body, null, 2), 'utf8');
  fs.renameSync(tmp, MARKER_FILE);
  return body;
}

/** The local date key used to mark what has been booked. */
function dateKey(d = new Date()) {
  return clock.dateKey(d.getTime());
}

/** Is this a business day the office works? */
function isBusinessDay(d = new Date()) {
  return clock.isBusinessDay(d.getTime());
}

/** The week key used for weekly streams: the ISO week of the date. */
function weekKey(d = new Date()) {
  return clock.weekKey(d.getTime());
}

/** Is this stream due right now? */
function isDue(stream, now = new Date()) {
  if (stream.cadence === 'daily') {
    if (!isBusinessDay(now)) return false;
    return clock.hourOf(now.getTime()) >= (stream.at ?? config.cadence.intakeHour);
  }
  if (stream.cadence === 'weekly') {
    if (clock.weekdayOf(now.getTime()) !== config.cadence.weeklyWeekday) return false;
    return clock.hourOf(now.getTime()) >= (stream.at ?? config.cadence.intakeHour);
  }
  return false;
}

/** Has this stream already been booked for its current period? */
function alreadyBooked(stream, marker, now = new Date()) {
  const key = stream.cadence === 'daily' ? dateKey(now) : weekKey(now);
  return marker.booked[stream.id] === key;
}

/**
 * Book the work that is due.
 *
 * Returns one line per stream it acted on. It books through the ordinary
 * create-and-assign path, so every task it books carries the same project,
 * sprint, budget, gate and reporting treatment as any other task.
 */
function run(agency, { now = new Date(), projectId = null, dryRun = false } = {}) {
  const marker = readMarker();
  const results = [];
  const project = projectId || marker.projectId || null;
  if (!project) {
    return { ok: false, reason: 'no_business_project', results };
  }

  for (const stream of STREAMS) {
    if (!isDue(stream, now)) {
      results.push({ stream: stream.id, action: 'not_due' });
      continue;
    }
    if (alreadyBooked(stream, marker, now)) {
      results.push({ stream: stream.id, action: 'already_booked' });
      continue;
    }
    if (dryRun) {
      results.push({ stream: stream.id, action: 'would_book' });
      continue;
    }
    if (!agency || typeof agency.createTask !== 'function') {
      results.push({ stream: stream.id, action: 'no_agency' });
      continue;
    }
    const task = agency.createTask({
      title: stream.title,
      projectId: project,
      phase: stream.phase,
      role: stream.role,
      estimateHours: stream.hours,
      description: stream.brief,
    });
    if (!task || !task.id) {
      results.push({ stream: stream.id, action: 'create_failed', reason: task && task.reason });
      continue;
    }
    let assigned = true;
    if (typeof agency.assignTask === 'function') {
      const res = agency.assignTask(task.id, stream.ownerId);
      assigned = Boolean(res && res.ok);
    }
    marker.booked[stream.id] = stream.cadence === 'daily' ? dateKey(now) : weekKey(now);
    writeMarker(marker);
    results.push({
      stream: stream.id,
      action: 'booked',
      taskId: task.id,
      title: stream.title,
      owner: stream.ownerId,
      assigned,
    });
  }
  return { ok: true, project, results };
}

/** Point the intake at the project the business work belongs to. */
function setProject(projectId) {
  const marker = readMarker();
  marker.projectId = projectId;
  writeMarker(marker);
  return marker;
}

/** Forget what has been booked. Used by the test harness. */
function reset() {
  writeMarker({ booked: {} });
}

module.exports = {
  MARKER_FILE,
  STREAMS,
  run,
  reset,
  setProject,
  isDue,
  isBusinessDay,
  dateKey,
  weekKey,
  readMarker,
};
