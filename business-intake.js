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

const { STATE: STATE_DIR } = require('./site-paths');
const MARKER_FILE = path.join(STATE_DIR, 'business-intake.json');

/**
 * How the office's agents reach the business.
 *
 * An unattended delegation may not run a shell command: the approval it would
 * wait for never arrives, the office interrupts it and the work is lost. So
 * the agents read files and write files, and the office's code does the
 * running. Every brief below therefore names a file to read and a file to
 * write, never a command to run.
 */

/** The day's account, risk state, orders and the desk's decisions. */
function snapshot() {
  return `${config.paths.state}/business-snapshot.json`;
}

/** Every instrument, with the office's own data-integrity verdict on it. */
function marketFile() {
  return `${config.paths.state}/business-market.json`;
}

/** The measured shortlist of candidate rules the research agents work from. */
function candidatesFile() {
  return `${config.paths.state}/business-candidates.json`;
}

/** Where a report belongs: the office's own report folder. */
function report(file) {
  return `${config.paths.reports}/${file}`;
}

/** Where a decision is handed to the code: the exchange inbox. */
function exchange(kind, file) {
  return `${config.paths.exchange}/${kind}/${file}`;
}

/**
 * The line every brief carries.
 *
 * The office runs unattended, so a delegation that waits for a human is a
 * delegation whose work is thrown away. The constraint is stated once here
 * rather than left to be rediscovered by every agent.
 */
const TOOLS =
  'Work with your file tools only — read, grep, glob, write. Do not run a shell command: an ' +
  'unattended tick has nobody to approve it, and the work would be lost.\n\n';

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
      TOOLS +
      'Scan the traded universe for opportunities across all four market families ' +
      '(equities, ETFs, indices, FX, crypto spot, crypto perpetuals).\n\n' +
      'Read the market summary the office wrote this morning: ' + marketFile() + '\n' +
      'It lists every instrument with its market family, provider, bar count, last close, the ' +
      '1-, 5- and 20-session returns, the largest gap between sessions, and the office\'s own ' +
      'integrity verdict. Use that file; do not open the raw cache.\n\n' +
      'Write ' + report('scan-<YYYY-MM-DD>.md') + ' with, for each market family: the ' +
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
      TOOLS +
      'Check that the market data the office trades on is sound.\n\n' +
      'Read ' + marketFile() + '. Every instrument carries a "tradable" verdict. It is true when ' +
      'the series is fresh, has no hole of more than five sessions and no more than a tenth ' +
      'of its sessions missing, has not stood still for ten sessions, has not moved further ' +
      'in one session than its asset class can move, and is quoted in a currency the office ' +
      'can value in rupiah. An instrument with ' +
      '"tradable": false lists the reasons.\n\n' +
      'Write ' + report('data-check-<YYYY-MM-DD>.md') + ' listing every instrument that fails, ' +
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
      TOOLS +
      'Turn the office\'s measured candidates into a thesis.\n\n' +
      'Read the shortlist the office measured today: ' + candidatesFile() + '\n' +
      'Each candidate is one rule applied to one instrument, with its in-sample and out-of-sample ' +
      'metrics and one check per promotion criterion. Read the metrics as they stand; do not ' +
      'recompute them and do not invent a rule the shortlist does not contain.\n\n' +
      'Write ' + report('thesis-<YYYY-MM-DD>.md') + ' with: the market family, the instrument, ' +
      'the rule in words, why the rule should work on this instrument, the measured evidence, ' +
      'and the risk that makes it wrong. Begin the file with the candidate id on a line of its ' +
      'own, so the next agent can find the rule you argued for.\n\n' +
      'Then hand your proposal to the office as one JSON file at\n' +
      '  ' + exchange('strategies', '<the candidate id>.json') + '\n' +
      'with exactly these keys and nothing else:\n' +
      '  {"id": "<the candidate id>", "name": "<a short name>", "market": "<market family>", ' +
      '"symbols": ["<the symbol>"], "type": "<the rule type>", "params": {<the rule parameters>}, ' +
      '"thesis": "' + report('thesis-<YYYY-MM-DD>.md') + '"}\n' +
      'The office reads that file and measures the rule itself. A proposal whose rule type or ' +
      'symbol is outside the traded universe is refused, and no proposal opens any risk: that ' +
      'needs an independent validation and a passing verdict.',
  },
  {
    id: 'digest-commentary',
    cadence: 'daily',
    at: 6,
    title: 'Owner brief: the day in the business',
    phase: 'Review',
    role: 'product_owner_product_manager',
    ownerId: 'po',
    hours: 0.5,
    brief:
      TOOLS +
      'Write the owner\'s read of the business day.\n\n' +
      'Read ' + snapshot() + ' for the account, the positions, the orders and the desk\'s ' +
      'decisions, and ' + marketFile() + ' for what the market did.\n\n' +
      'Write ' + report('brief-<YYYY-MM-DD>.md') + ' with four sentences: what happened to the ' +
      'capital, what the desk traded or refused and why, what the research found, and the one ' +
      'thing the owner should know. Write for an owner reading on a phone: plain, no jargon, no ' +
      'numbers you cannot justify from the files you read. The owner\'s daily digest quotes this ' +
      'brief, so it must stand on its own.',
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
      TOOLS +
      'Review the risk the office is carrying today.\n\n' +
      'Read ' + snapshot() + '. It holds the account, the open positions, the last thirty orders ' +
      'and fills, the limits in force, and every decision the desk made with its reason.\n\n' +
      'Write ' + report('risk-<YYYY-MM-DD>.md') + ' with: current exposure by market family, ' +
      'the position furthest from its limit, the orders the risk engine refused and why, and ' +
      'whether any limit is close enough to bind. The limits are recorded in ' +
      config.paths.root + '/business-config.js and are enforced in code: report a limit you think ' +
      'is wrong, do not change it.',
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
      TOOLS +
      'Review the book the desk is holding.\n\n' +
      'Read ' + snapshot() + '.\n\n' +
      'Write ' + report('positions-<YYYY-MM-DD>.md') + ' with: each open position, why it is ' +
      'open, which promoted strategy it belongs to, the unrealised result, and what would make ' +
      'you close it. A position with no promoted strategy behind it is a finding: the risk engine ' +
      'refuses to open one, so it should not exist.',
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
      TOOLS +
      'Reconcile the book.\n\n' +
      'Read ' + snapshot() + '. It holds the account, the positions, the orders and the fills.\n\n' +
      'Write ' + report('reconciliation-<YYYY-MM-DD>.md') + ' with: cash, positions, market value, ' +
      'net asset value, the fees paid, and whether every order has a matching fill. Where the ' +
      'record does not add up, that is the finding: say which numbers disagree and by how much.',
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
      TOOLS +
      'Check the office against its own rules.\n\n' +
      'Read ' + snapshot() + ' for the orders, the decisions and the limits, and the office\'s own ' +
      'rules in ' + config.paths.root + '/docs/agency-decisions.md.\n\n' +
      'Write ' + report('compliance-<YYYY-MM-DD>.md') + ' with: every order placed today and the ' +
      'risk approval it carried, every order refused and the rule that refused it, every order ' +
      'that opened risk without a promoted strategy (there must be none), and every gap you found. ' +
      'This office is not a licensed broker and does not present itself as one; say so plainly if a ' +
      'report would otherwise read as a regulated activity.',
  },
  {
    id: 'strategy-validation',
    cadence: 'daily',
    at: 7,
    title: 'Independent validation of candidate strategies',
    phase: 'Validation',
    role: 'quality_assurance',
    ownerId: 'qa',
    hours: 2,
    brief:
      TOOLS +
      'Validate one candidate strategy independently.\n\n' +
      'Read the shortlist the office measured today: ' + candidatesFile() + '\n' +
      'Read the account and the risk state in ' + snapshot() + '.\n' +
      'Read the most recent thesis in ' + config.paths.reports + '/ and check the rule it argues ' +
      'for against the measured metrics. If the thesis for today is not there yet, validate the ' +
      'best candidate that has one.\n\n' +
      'The id you validate is the id the thesis begins with, and it is the id your verdict file ' +
      'must carry: a verdict for an id the office does not know is refused.\n\n' +
      'Write ' + report('validation-<YYYY-MM-DD>.md') + ' with: the candidate you validated, the ' +
      'evidence you checked, whether it clears each promotion criterion, and your verdict.\n\n' +
      'Then hand your verdict to the office as one JSON file at\n' +
      '  ' + exchange('verdicts', '<the strategy id>.json') + '\n' +
      'with exactly these keys and nothing else:\n' +
      '  {"id": "<the strategy id>", "result": "pass" or "fail", "validatedBy": ' +
      '"quality_assurance", "evidence": "' + report('validation-<YYYY-MM-DD>.md') + '", "notes": ' +
      '"<one line>"}\n' +
      'A "pass" is necessary but never sufficient: the office measures the rule again at the ' +
      'moment of promotion and refuses anything that does not clear the criteria. You may not ' +
      'validate a rule you wrote, and you may not write the rule you validate.',
  },
  {
    id: 'portfolio-construction',
    cadence: 'weekly',
    at: 6,
    title: 'Portfolio construction and strategy review',
    phase: 'Thesis',
    role: 'product_owner_product_manager',
    ownerId: 'po',
    hours: 3,
    brief:
      TOOLS +
      'Decide what the office should be running this week.\n\n' +
      'Read ' + snapshot() + ' for the strategies on record, the book, and the desk\'s decisions ' +
      'this week, and ' + candidatesFile() + ' for the measured shortlist.\n\n' +
      'Write ' + report('construction-<YYYY-MM-DD>.md') + ' with: what is running and why, what ' +
      'the book should hold next, what should be retired and why, and what the office should ' +
      'research next week.\n\n' +
      'Retire a strategy by handing the office one JSON file at\n' +
      '  ' + exchange('verdicts', '<the strategy id>.json') + '\n' +
      'with exactly these keys and nothing else:\n' +
      '  {"id": "<the strategy id>", "result": "retire", "validatedBy": ' +
      '"product_owner_product_manager", "notes": "<why>"}\n' +
      'Do not retire a strategy because it lost money in one week; retire it because the rule no ' +
      'longer holds or because the risk no longer fits.',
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
      TOOLS +
      'Review the risk engine itself, not just this week\'s exposure.\n\n' +
      'Read ' + config.paths.root + '/risk-engine.js and ' + config.paths.root +
      '/business-config.js, and ' + snapshot() + ' for how the book has behaved.\n\n' +
      'Write ' + report('risk-model-<YYYY-MM-DD>.md') + ' with: whether each limit is still the ' +
      'right limit given how the book has behaved, which rule has fired and which has never been ' +
      'tested, and any gap in the controls. Propose changes — do not make them. Changing a limit ' +
      'is the owner\'s decision, and the limits are enforced in code.',
  },
  {
    id: 'execution-plan',
    cadence: 'weekly',
    at: 6,
    title: 'Execution review for the week',
    phase: 'Execution',
    role: 'trader_execution',
    ownerId: 'trader',
    hours: 3,
    brief:
      TOOLS +
      'Review how the week was executed and what the week ahead should hold.\n\n' +
      'Read ' + snapshot() + '. It holds the strategies on record, the orders, the fills and the ' +
      'desk\'s decisions with their reasons.\n\n' +
      'Write ' + report('execution-<YYYY-MM-DD>.md') + ' with: the trades the desk placed, the ' +
      'instrument, the side, the size as a percentage of net asset value, the promoted strategy ' +
      'each belonged to, and the reason. Then set out what the week ahead should hold and what ' +
      'would change it. Sizes must fit the limits in ' + config.paths.root +
      '/business-config.js. An order without a promoted strategy behind it is refused by the risk ' +
      'engine.',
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
      TOOLS +
      'Audit the week.\n\n' +
      'Read ' + snapshot() + ' for every order, fill and decision of the week, and the journals ' +
      'in ' + config.paths.state + '/.\n\n' +
      'Write ' + report('audit-<YYYY-MM-DD>.md') + ' with: every order, the risk approval it ' +
      'carried, every refusal, every limit that fired, every change to the strategy registry, and ' +
      'anything that cannot be explained from the record. Where the record does not explain ' +
      'something, that is the finding.',
  },
];

// ------------------------------------------------------------------ standing work
const STANDING_STREAMS = [
  {
    id: 'standing-intelligence-refresh',
    cadence: 'standing',
    title: 'Standing intelligence refresh',
    phase: 'Research',
    role: 'business_enablement',
    ownerId: 'be',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Refresh the office intelligence between the scheduled intakes.\n\n' +
      'Read ' + snapshot() + ' and ' + marketFile() + '.\n\n' +
      'Write ' + report('standing-intel-<YYYY-MM-DD-HHMM>.md') + ' with the markets that moved most, the standing positions and the one thing that changed since the last report.',
  },
  {
    id: 'standing-data-patrol',
    cadence: 'standing',
    title: 'Standing data-integrity patrol',
    phase: 'Research',
    role: 'data_analyst',
    ownerId: 'da',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Patrol the market data between scheduled intakes.\n\n' +
      'Read ' + marketFile() + '.\n\n' +
      'Write ' + report('standing-data-<YYYY-MM-DD-HHMM>.md') + ' listing any instrument that became untradable or suspicious, or a one-line clear report if none changed.',
  },
  {
    id: 'standing-thesis-refresh',
    cadence: 'standing',
    title: 'Standing thesis refresh',
    phase: 'Thesis',
    role: 'ai_engineer',
    ownerId: 'aie',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Refresh the thesis lane between scheduled intakes.\n\n' +
      'Read ' + candidatesFile() + '.\n\n' +
      'Write ' + report('standing-thesis-<YYYY-MM-DD-HHMM>.md') + ' with one paragraph on the strongest candidate now and the fact that would change the call.',
  },
  {
    id: 'standing-execution-patrol',
    cadence: 'standing',
    title: 'Standing execution-book patrol',
    phase: 'Monitoring',
    role: 'trader_execution',
    ownerId: 'trader',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Patrol the book between scheduled intakes.\n\n' +
      'Read ' + snapshot() + '.\n\n' +
      'Write ' + report('standing-positions-<YYYY-MM-DD-HHMM>.md') + ' with every open position and what you would close, or that nothing has changed.',
  },
  {
    id: 'standing-risk-patrol',
    cadence: 'standing',
    title: 'Standing risk patrol',
    phase: 'Monitoring',
    role: 'risk_manager',
    ownerId: 'rm',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Patrol the risk the office is carrying between scheduled intakes.\n\n' +
      'Read ' + snapshot() + '.\n\n' +
      'Write ' + report('standing-risk-<YYYY-MM-DD-HHMM>.md') + ' with exposure by family and any limit that is close to binding, or a one-line clear report.',
  },
  {
    id: 'standing-market-making-patrol',
    cadence: 'standing',
    title: 'Standing market-making patrol',
    phase: 'Monitoring',
    role: 'market_maker',
    ownerId: 'mm',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Patrol liquidity and spreads between scheduled intakes.\n\n' +
      'Read ' + marketFile() + ' and ' + snapshot() + '.\n\n' +
      'Write ' + report('standing-liquidity-<YYYY-MM-DD-HHMM>.md') + ' with any spread or liquidity change that merits notice, or a one-line clear report.',
  },
  {
    id: 'standing-compliance-patrol',
    cadence: 'standing',
    title: 'Standing compliance patrol',
    phase: 'Review',
    role: 'broker_dealer_compliance',
    ownerId: 'bdc',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Patrol the office against its own rules between scheduled intakes.\n\n' +
      'Read ' + snapshot() + '.\n\n' +
      'Write ' + report('standing-compliance-<YYYY-MM-DD-HHMM>.md') + ' with any order or refusal worth noting, or a one-line clear report.',
  },
  {
    id: 'standing-settlement-patrol',
    cadence: 'standing',
    title: 'Standing settlement patrol',
    phase: 'Monitoring',
    role: 'finance_operations',
    ownerId: 'fin',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Patrol the book for settlement and cash integrity between scheduled intakes.\n\n' +
      'Read ' + snapshot() + '.\n\n' +
      'Write ' + report('standing-reconciliation-<YYYY-MM-DD-HHMM>.md') + ' with any cash or position mismatch, or a one-line clear report.',
  },
  {
    id: 'standing-portfolio-patrol',
    cadence: 'standing',
    title: 'Standing portfolio patrol',
    phase: 'Review',
    role: 'product_owner_product_manager',
    ownerId: 'po',
    hours: 0.25,
    skipIfOpen: true,
    brief:
      TOOLS +
      'Patrol the business state between scheduled intakes.\n\n' +
      'Read ' + snapshot() + ' and ' + marketFile() + '.\n\n' +
      'Write ' + report('standing-portfolio-<YYYY-MM-DD-HHMM>.md') + ' with capital, exposure, one risk, one opportunity and one action.',
  },
];

STREAMS.push(...STANDING_STREAMS);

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
  if (stream.cadence === 'standing') {
    return isBusinessDay(now);
  }
  return false;
}

/** Has this stream already been booked for its current period? */
function standingCycleKey(now = new Date()) {
  const interval = (config.cadence.standingIntervalMinutes || 10) * 60 * 1000;
  return dateKey(now) + '-' + Math.floor(now.getTime() / interval);
}

/** Does this role already have work open on the board? */
function roleHasOpenWork(agency, role) {
  if (!agency || typeof agency.state !== 'function') return false;
  let tasks = [];
  try {
    tasks = agency.state().tasks || [];
  } catch (e) {
    return false;
  }
  return tasks.some((t) => t.role === role && ['ready', 'in_progress', 'review'].includes(t.status));
}

function alreadyBooked(stream, marker, now = new Date()) {
  if (stream.cadence === 'standing') {
    return marker.booked[stream.id] === standingCycleKey(now);
  }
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
    if (stream.skipIfOpen && roleHasOpenWork(agency, stream.role)) {
      results.push({ stream: stream.id, action: 'role_has_open_work' });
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
    marker.booked[stream.id] =
      stream.cadence === 'daily' ? dateKey(now) :
      stream.cadence === 'standing' ? standingCycleKey(now) : weekKey(now);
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
  standingCycleKey,
  roleHasOpenWork,
  readMarker,
};
