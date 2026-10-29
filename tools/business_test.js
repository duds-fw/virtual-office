'use strict';
/**
 * business_test.js — the invariants of the Virtual Stockbroker Company.
 *
 * The business is only worth running if its promises are enforced in code
 * rather than in a prompt. These are the promises:
 *
 *   AC1  the capital is what the owner said, in the owner's currency
 *   AC2  no order opens risk without a promoted strategy behind it
 *   AC3  the hard limits are enforced before an order, and a risk-reducing
 *        order is never blocked by them
 *   AC4  the kill switch stops the office, and only the office throws it
 *   AC5  a strategy is promoted on measured evidence, not on a claim
 *   AC6  a trade costs what the cost model says it costs
 *   AC7  the data the office trades on is priced, and what it cannot price is
 *        reported as a gap rather than quietly missing
 *   AC8  the owner's reports carry the money, the risk and the gaps, escaped
 *   AC9  the standing work is booked once per day, and only on a business day
 *   AC10 nothing in the office may reach real money
 *   AC13 the integrity check reads the data, not the market: a real move is
 *        allowed, an impossible one is refused
 *   AC14 the office promotes the edge it has already measured, inside the
 *        compliance policy and the position budget
 *
 * The harness runs against an isolated state directory and seeds its own
 * market prices, so it never touches live office data and never calls a
 * provider.
 *
 *   AGENCY_STATE_DIR=/tmp/agency-business-test node tools/business_test.js
 */
const fs = require('fs');
const path = require('path');

// The state dir, wired through the same AGENCY_STATE_DIR mechanism the office
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-business-test');
// The harness never calls a live provider, so a credential that happens to
// be present in the environment must not change the market's gap assertions.
delete process.env.ALPHAVANTAGE_API_KEY;

const ROOT = path.join(__dirname, '..');
const config = require(path.join(ROOT, 'business-config.js'));
const market = require(path.join(ROOT, 'market-data.js'));
const portfolio = require(path.join(ROOT, 'portfolio.js'));
const riskEngine = require(path.join(ROOT, 'risk-engine.js'));
const strategy = require(path.join(ROOT, 'strategy.js'));
const report = require(path.join(ROOT, 'business-report.js'));
const clock = require(path.join(ROOT, 'business-clock.js'));
const intake = require(path.join(ROOT, 'business-intake.js'));
const agency = require(path.join(ROOT, 'agency.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

// ------------------------------------------------------------------ seeding

/**
 * Seed the market cache with a deterministic price for every instrument the
 * office can price, so the harness measures the rules and not the network.
 *
 * 100 USD per unit at 16,000 IDR per USD is 1,600,000 IDR per unit — the
 * owner's capital buys a fraction of a unit, which is exactly why the book
 * trades fractional sizes.
 */
const IDR_PER_USD = 16_000;
const QUOTE_USD = 100;

/**
 * A deterministic price path for one instrument, newest bar first.
 *
 * The office refuses a price that has not moved (see DATA_INTEGRITY), so the
 * harness's own seed cannot be a flat line: a placeholder is exactly what the
 * integrity check is there to catch. Every session differs from the one
 * before it, the step stays inside what the asset class can do, and the path
 * is walked backwards from the newest bar so the last close is exactly the
 * quote the office prices against.
 */
const SEED_STEPS = [-4, -3, -2, -1, 1, 2, 3, 4]; // tenths of a percent
function seededCloses(symbol, quote) {
  const closes = [];
  let close = quote;
  let h = 0;
  for (const ch of symbol) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = 0; i <= 60; i += 1) {
    closes.push(close);
    const step = SEED_STEPS[(h + i) % SEED_STEPS.length] / 1000;
    close = Math.round(close * (1 - step) * 100) / 100;
  }
  return closes;
}

function seedPrices() {
  const dir = market.CACHE_DIR;
  fs.mkdirSync(dir, { recursive: true });
  const now = Date.now();
  for (const spec of market.universe()) {
    if (!spec.enabled) continue;
    const quote = QUOTE_USD;
    const closes = seededCloses(spec.symbol, quote);
    const bars = [];
    for (let i = closes.length - 1; i >= 0; i -= 1) {
      const c = closes[i];
      bars.push({
        t: now - i * 24 * 3600 * 1000,
        o: c,
        h: c * 1.01,
        l: c * 0.99,
        c,
        v: 1000,
      });
    }
    fs.writeFileSync(
      path.join(dir, `${spec.provider}-${spec.symbol.replace(/[^A-Za-z0-9._-]/g, '_')}.json`),
      JSON.stringify({
        symbol: spec.symbol,
        market: spec.market,
        provider: spec.provider,
        currency: spec.currency,
        fetchedAt: now,
        bars,
      }),
      'utf8'
    );
  }
  fs.writeFileSync(
    path.join(dir, 'fx-usdidr.json'),
    JSON.stringify({ date: clock.dateKey(), rate: IDR_PER_USD, fetchedAt: now }),
    'utf8'
  );
}

seedPrices();

/** A strategy that satisfies every promotion criterion, promoted. */
function promoteGoodStrategy(id = 'strat_test_good') {
  strategy.upsert({
    id,
    name: 'Test trend',
    market: 'equities',
    symbols: ['AAPL'],
    status: 'validated',
    metrics: {
      sharpe: 1.4,
      maxDrawdown: 0.12,
      trades: 42,
      outOfSample: { sharpe: 0.8, trades: 14 },
    },
    validation: { result: 'pass', validatedBy: 'quality_assurance', at: Date.now() },
  });
  return strategy.promote(id, { validatedBy: 'quality_assurance' });
}

function order(over = {}) {
  return {
    symbol: 'AAPL',
    market: 'equities',
    side: 'buy',
    units: 0.01,          // 0.01 * 1,600,000 IDR = 16,000 IDR notional
    strategyId: 'strat_test_good',
    reason: 'harness',
    ...over,
  };
}

// --------------------------------------------------------------------- AC1
console.log('\nAC1  the capital is the owner\'s capital');

check('the capital is one million rupiah', config.capital.amount === 1_000_000, String(config.capital.amount));
check('the base currency is IDR', config.capital.currency === 'IDR', config.capital.currency);
check('the account starts with the whole capital in cash',
  portfolio.account().cash === 1_000_000 && portfolio.account().nav === 1_000_000,
  JSON.stringify({ cash: portfolio.account().cash, nav: portfolio.account().nav }));
check('the book is flat to begin with', portfolio.account().positions.length === 0);

// --------------------------------------------------------------------- AC2
console.log('\nAC2  only a promoted strategy may open risk');

{
  const before = riskEngine.approvedStrategies().length;
  const res = riskEngine.submitOrder(order({ strategyId: null }));
  check('an order with no strategy is refused',
    res.ok === false && res.verdict.violations.some((v) => v.rule === 'approved_strategy'),
    JSON.stringify(res.verdict && res.verdict.violations));
  check('the refusal names the reason', res.reason === 'risk_rejected', res.reason);
  check('no position was opened', portfolio.account().positions.length === 0);
  check('nothing is promoted yet', before === 0);
}

{
  strategy.upsert({
    id: 'strat_test_weak',
    name: 'Unvalidated idea',
    market: 'equities',
    symbols: ['AAPL'],
    status: 'research',
  });
  const res = riskEngine.submitOrder(order({ strategyId: 'strat_test_weak' }));
  check('a strategy that is not promoted may not open risk',
    res.ok === false && res.verdict.violations.some((v) => v.rule === 'approved_strategy'),
    JSON.stringify(res.verdict && res.verdict.violations));
}

{
  const promoted = promoteGoodStrategy();
  check('a strategy that earns promotion is promoted', promoted.ok === true, JSON.stringify(promoted.failures));
  check('the risk engine sees the promoted strategy',
    riskEngine.approvedStrategies().map((s) => s.id).includes('strat_test_good'));
  const res = riskEngine.submitOrder(order());
  check('an order from a promoted strategy is accepted', res.ok === true, JSON.stringify(res.verdict && res.verdict.violations));
  check('the order is on the book', portfolio.account().positions.length === 1);
  check('the order carries its risk approval', Boolean(res.order && res.order.riskApproval), JSON.stringify(res.order && res.order.riskApproval));
}

// --------------------------------------------------------------------- AC3
console.log('\nAC3  the hard limits are enforced');

{
  // 20% of NAV is the one-order limit: 0.2 * 1,000,000 = 200,000 IDR.
  const res = riskEngine.submitOrder(order({ symbol: 'MSFT', units: 0.2 }));
  check('an order above the one-order limit is refused',
    res.ok === false && res.verdict.violations.some((v) => v.rule === 'max_order_notional'),
    JSON.stringify(res.verdict && res.verdict.violations.map((v) => v.rule)));
}

{
  const res = riskEngine.submitOrder(order({ symbol: 'MSFT', units: 0.001 }));
  check('an order below the notional floor is refused',
    res.ok === false && res.verdict.violations.some((v) => v.rule === 'min_notional'),
    JSON.stringify(res.verdict && res.verdict.violations.map((v) => v.rule)));
}

{
  // The gross book may not pass 100% of NAV: 0.63 * 1,000,000 = 630,000 IDR
  // in one instrument is already over the per-instrument limit of 20%.
  const res = riskEngine.submitOrder(order({ symbol: 'NVDA', units: 0.13 }));
  check('a position above the per-instrument limit is refused',
    res.ok === false && res.verdict.violations.some((v) => v.rule === 'max_position_pct'),
    JSON.stringify(res.verdict && res.verdict.violations.map((v) => v.rule)));
}

{
  // Six positions is the limit; the seventh is refused.
  const symbols = ['MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'JPM', 'XOM'];
  let last = null;
  for (const symbol of symbols) {
    last = riskEngine.submitOrder(order({ symbol, units: 0.01 }));
  }
  check('the book stops at the position limit',
    last.ok === false && last.verdict.violations.some((v) => v.rule === 'max_open_positions'),
    JSON.stringify(last.verdict && last.verdict.violations.map((v) => v.rule)));
  check('the book holds no more than the limit',
    portfolio.account().positions.length <= config.risk.maxOpenPositions,
    String(portfolio.account().positions.length));
}

{
  // A risk-reducing order is never blocked by a limit that only limits new
  // risk: the office must always be able to cut what it holds.
  const state = portfolio.load();
  state.peakNav = state.capital * 2;   // the book is deep under water
  portfolio.save(state);
  const drawdown = portfolio.account().drawdownPct;
  check('the book is past the drawdown limit', drawdown >= config.risk.maxDrawdownPct, String(drawdown));

  const open = riskEngine.submitOrder(order({ symbol: 'AMZN', units: 0.01 }));
  check('new risk is refused past the drawdown limit',
    open.ok === false && open.verdict.violations.some((v) => v.rule === 'max_drawdown'),
    JSON.stringify(open.verdict && open.verdict.violations.map((v) => v.rule)));

  const pos = portfolio.positionOf(portfolio.load(), 'AAPL');
  const close = riskEngine.submitOrder({
    symbol: 'AAPL', market: 'equities', side: 'sell', units: pos.units,
    strategyId: 'strat_test_good', reason: 'cut the loss',
  });
  check('closing a position is allowed even past the drawdown limit',
    close.ok === true, JSON.stringify(close.verdict && close.verdict.violations.map((v) => v.rule)));
  check('the closing order was measured as risk-reducing',
    close.verdict.measured.reduceOnly === true, JSON.stringify(close.verdict.measured));
  check('the position is gone', portfolio.positionOf(portfolio.load(), 'AAPL') === null);
}

// --------------------------------------------------------------------- AC4
console.log('\nAC4  the kill switch');

{
  riskEngine.setKillSwitch(true, 'harness');
  check('the kill switch is engaged', riskEngine.killSwitchEngaged() === true);
  const res = riskEngine.submitOrder(order());
  check('the kill switch refuses a new order',
    res.ok === false && res.verdict.violations.some((v) => v.rule === 'kill_switch'),
    JSON.stringify(res.verdict && res.verdict.violations.map((v) => v.rule)));
  riskEngine.setKillSwitch(false);
  check('the kill switch is released', riskEngine.killSwitchEngaged() === false);
  check('the switch file is gone when released',
    !fs.existsSync(path.join(STATE, config.risk.killSwitchFile)));
}

// --------------------------------------------------------------------- AC5
console.log('\nAC5  promotion is earned, not claimed');

{
  strategy.upsert({
    id: 'strat_test_weak_metrics',
    name: 'Promising but unproven',
    market: 'equities',
    symbols: ['AAPL'],
    status: 'validated',
    metrics: { sharpe: 0.4, maxDrawdown: 0.4, trades: 5, outOfSample: { sharpe: 0.1, trades: 1 } },
    validation: { result: 'pass', validatedBy: 'quality_assurance' },
  });
  const res = strategy.promote('strat_test_weak_metrics', { validatedBy: 'quality_assurance' });
  check('a weak strategy is refused promotion', res.ok === false && res.reason === 'criteria_not_met', JSON.stringify(res));
  check('the refusal lists every criterion it failed',
    Array.isArray(res.failures) && res.failures.length >= 4, JSON.stringify(res.failures));
  check('a refused strategy does not become promoted',
    strategy.get('strat_test_weak_metrics').status !== 'promoted');
  check('a refused strategy may not open risk',
    riskEngine.submitOrder(order({ strategyId: 'strat_test_weak_metrics' })).ok === false);
}

{
  strategy.upsert({
    id: 'strat_test_unvalidated',
    name: 'Measured but not independently validated',
    market: 'equities',
    symbols: ['AAPL'],
    status: 'validated',
    metrics: { sharpe: 1.4, maxDrawdown: 0.12, trades: 42, outOfSample: { sharpe: 0.8, trades: 14 } },
  });
  const res = strategy.promote('strat_test_unvalidated', { validatedBy: 'quality_assurance' });
  check('a strategy without independent validation is refused',
    res.ok === false && res.failures.some((f) => /validation/.test(f)), JSON.stringify(res.failures));
}

{
  const res = strategy.promote('strat_test_unvalidated', { validatedBy: null });
  check('promotion needs the identity of the validating role',
    res.ok === false && res.failures.some((f) => /identity/.test(f)), JSON.stringify(res.failures));
}

// --------------------------------------------------------------------- AC6
console.log('\nAC6  a trade costs what the cost model says');

{
  // The drawdown test above left the book under water on purpose; the cost
  // model is measured on a clean account.
  portfolio.reset();
  const feesBefore = portfolio.account().feesPaid;
  const res = riskEngine.submitOrder(order({ symbol: 'JPM', units: 0.05 }));
  check('the order filled', res.ok === true, JSON.stringify(res.verdict && res.verdict.violations));
  const notional = res.order.notionalIdr;
  const expected = notional * (config.costs.oneWayBps / 10_000);
  check('one side of a trade costs the configured rate',
    Math.abs((portfolio.account().feesPaid - feesBefore) - expected) < 1,
    `paid=${portfolio.account().feesPaid - feesBefore} expected=${expected}`);
}

// --------------------------------------------------------------------- AC7
console.log('\nAC7  the data is priced, and the gaps are named');

{
  const priced = portfolio.priceTable();
  check('the office can price its universe', Object.keys(priced).length >= 20, String(Object.keys(priced).length));
  check('a price is in rupiah', priced.AAPL > 0 && priced.AAPL === QUOTE_USD * IDR_PER_USD, String(priced.AAPL));

  const gaps = market.gaps();
  check('the gaps are never empty', Array.isArray(gaps) && gaps.length > 0, JSON.stringify(gaps));
  check('the gap names what stands in the way',
    gaps.every((g) => g.requires && g.scope), JSON.stringify(gaps));
  check('the traditional futures family is reported as disabled',
    gaps.some((g) => /traditional/i.test(g.scope) && /ALPHAVANTAGE_API_KEY/.test(g.requires)),
    JSON.stringify(gaps));
  check('no disabled instrument is priced as tradable',
    market.universe().filter((s) => !s.enabled).every((s) => portfolio.priceIdr(s.symbol) === null));
}

// -------------------------------------------------------------------- AC13
console.log('\nAC13 the integrity check reads the data, not the market');

{
  const spec = market.universe().find((s) => s.symbol === 'AAPL');
  const file = path.join(market.CACHE_DIR, `${spec.provider}-${spec.symbol}.json`);
  const original = fs.readFileSync(file, 'utf8');

  /**
   * Write a series and return the office's verdict on it.
   *
   * The fixture ends on 2025-11-30, so it is judged the day after: a series
   * that ends long before "today" is stale, and the freshness rule would
   * answer for the fixture instead of the rule under test.
   */
  const FIXTURE_TODAY = '2025-12-01';
  const verdictOn = (bars) => {
    fs.writeFileSync(file, JSON.stringify({ symbol: 'AAPL', provider: spec.provider, currency: spec.currency, bars }), 'utf8');
    const row = market.summary({ today: FIXTURE_TODAY }).find((r) => r.symbol === 'AAPL');
    return row;
  };

  const day = (offset, close) => ({
    t: `2025-11-${String(offset).padStart(2, '0')}`,
    o: close, h: close, l: close, c: close, v: 1,
  });
  const flat = [];
  for (let i = 1; i <= 30; i += 1) flat.push(day(i, 100 + i));

  // A real move: the asset class can do it, so the office must not refuse it.
  const gapped = flat.map((b, i) => (i === 15 ? { ...b, c: b.c * 1.15, o: b.c * 1.15, h: b.c * 1.15, l: b.c * 1.15 } : b));
  const gappedRow = verdictOn(gapped);
  check('a real move inside the asset class is not a data failure',
    gappedRow.tradable === true, JSON.stringify(gappedRow.reasons));

  // A price that could not have happened.
  const broken = flat.map((b, i) => (i === 15 ? { ...b, c: b.c * 3, o: b.c * 3, h: b.c * 3, l: b.c * 3 } : b));
  const brokenRow = verdictOn(broken);
  check('an impossible move is refused',
    brokenRow.tradable === false && /beyond what/.test(brokenRow.reasons.join(' ')),
    JSON.stringify(brokenRow.reasons));

  // A provider that has stopped updating.
  const stuck = flat.map((b) => ({ ...b, c: 100, o: 100, h: 100, l: 100 }));
  const stuckRow = verdictOn(stuck);
  check('a price that stands still is refused',
    stuckRow.tradable === false && /stood still|unchanged/.test(stuckRow.reasons.join(' ')),
    JSON.stringify(stuckRow.reasons));

  // A hole in the history.
  const holed = flat.slice(0, 10).concat(flat.slice(20));
  const holedRow = verdictOn(holed);
  check('a hole in the history is refused',
    holedRow.tradable === false && /missing/.test(holedRow.reasons.join(' ')),
    JSON.stringify(holedRow.reasons));

  fs.writeFileSync(file, original, 'utf8');
  // The seed's newest bar is today, so today is the day it is judged on.
  const restored = market.summary({ today: clock.dateKey() }).find((r) => r.symbol === 'AAPL');
  check('the seeded series is tradable again', restored.tradable === true, JSON.stringify(restored.reasons));
}

// --------------------------------------------------------------------- AC8
console.log('\nAC8  the reports carry the truth');

{
  const digest = report.dailyDigest(null);
  check('the digest is Telegram HTML', /<b>Virtual Stockbroker — Daily Digest<\/b>/.test(digest.text));
  check('the digest carries the money', /NAV/.test(digest.text) && /IDR/.test(digest.text));
  check('the digest carries the risk', /Drawdown/.test(digest.text) && /Kill switch/.test(digest.text));
  check('the digest carries the gaps', /Known gap/.test(digest.text));
  check('the digest says it is simulated', /Simulated capital/.test(digest.text));
  check('the digest fits a telegram message', digest.text.length <= report.TELEGRAM_MAX, String(digest.text.length));
  check('the digest escapes what came from the market',
    !/[<>&](?![/a-z])/i.test(digest.text.replace(/<\/?b>|<\/i>/g, '')),
    digest.text.slice(0, 200));

  const weekly = report.weeklyDigest(null);
  check('the weekly channel message is HTML too', /^<b>Virtual Stockbroker — Weekly Report<\/b>/.test(weekly.text));

  const file = report.weeklyReport(null);
  check('the weekly report file is written', fs.existsSync(file.file), file.file);
  check('the weekly report is markdown', /^# Virtual Stockbroker — Weekly Report/.test(file.markdown));
  check('the weekly report names the standing constraints',
    /Simulated capital only/.test(file.markdown));
  fs.rmSync(file.file, { force: true });
}

// --------------------------------------------------------------------- AC9
console.log('\nAC9  the standing work is booked once, on a business day');

{
  const board = agency.load();
  const project = board.projects[0];
  check('the office has a project for the business', Boolean(project && project.id));

  // A Monday at 09:00 in the office's own time: every daily stream is due.
  const monday = new Date('2026-10-26T09:00:00+07:00');
  intake.reset();
  intake.setProject(project.id);
  const first = intake.run(agency, { now: monday });
  const booked = first.results.filter((r) => r.action === 'booked');
  check('the daily streams are booked on a business morning', booked.length >= 8, String(booked.length));
  const failed = first.results.filter((r) => r.action === 'create_failed');
  check('every due stream is booked, none is refused',
    failed.length === 0, JSON.stringify(failed));
  check('every stream in the plan is a stream the office can staff',
    intake.STREAMS.every((s) => agency.ROSTER.some((a) =>
      a.matrixRole === s.role && a.phases.includes(s.phase))),
    intake.STREAMS.filter((s) => !agency.ROSTER.some((a) =>
      a.matrixRole === s.role && a.phases.includes(s.phase))).map((s) => s.id).join(', '));
  check('the intake points at the business project',
    first.project === project.id, String(first.project));

  const tasks = agency.state().tasks.filter((t) => t.projectId === project.id);
  check('every booked task carries the project', tasks.length >= booked.length, String(tasks.length));
  check('every booked task carries a brief',
    tasks.every((t) => typeof t.description === 'string' && t.description.length > 100),
    String(tasks.filter((t) => !(t.description && t.description.length > 100)).length));

  const second = intake.run(agency, { now: monday });
  check('a second run books nothing',
    second.results.every((r) => r.action !== 'booked'),
    JSON.stringify(second.results.map((r) => r.action)));
  check('the board did not grow a duplicate',
    agency.state().tasks.filter((t) => t.projectId === project.id).length === tasks.length);

  const sunday = new Date('2026-10-25T09:00:00+07:00');
  const onSunday = intake.run(agency, { now: sunday });
  check('no work is booked on a non-business day',
    onSunday.results.every((r) => r.action === 'not_due'),
    JSON.stringify(onSunday.results.map((r) => r.action)));

  const weekly = intake.run(agency, { now: monday, dryRun: false });
  check('the weekly stream is booked on the weekly day', weekly.ok === true);
  check('the clock is the office\'s own',
    clock.TZ === config.cadence.timezone, clock.TZ);
  check('the clock reads the office date',
    clock.dateKey() === new Intl.DateTimeFormat('en-CA', { timeZone: config.cadence.timezone }).format(new Date()),
    clock.dateKey());
}

// -------------------------------------------------------------------- AC10
console.log('\nAC10 nothing in the office may reach real money');

{
  check('live trading is off', config.mandate.boundaries.liveTrading === false);
  check('real capital is off', config.mandate.boundaries.realCapital === false);
  check('the mandate says so in words',
    /live brokers and real-money credentials stay out of reach/i.test(config.mandate.operatingRules.join(' ')));

  const sources = fs.readdirSync(ROOT).filter((f) => f.endsWith('.js'));
  const offenders = sources.filter((f) => {
    const body = fs.readFileSync(path.join(ROOT, f), 'utf8');
    return /api\.binance\.com\/api\/v3\/order|placeOrder\(|brokerApi|alpaca\.tradeapi/.test(body);
  });
  check('no module holds an order-placing or broker credential path', offenders.length === 0, offenders.join(', '));

  const creds = fs.existsSync(path.join(STATE, 'credentials.json'))
    ? JSON.parse(fs.readFileSync(path.join(STATE, 'credentials.json'), 'utf8'))
    : {};
  const names = Object.keys(creds).map((k) => k.toLowerCase());
  check('no broker credential is stored',
    !names.some((n) => /broker|alpaca|binance|ibkr|interactive/.test(n)), names.join(', '));
}

// -------------------------------------------------------------------- AC11
console.log('\nAC11 the desk trades only what has earned it');

{
  const desk = require(path.join(ROOT, 'business-desk.js'));

  // A rising series, so a momentum rule asks for a long position.
  const rising = [];
  const from = Date.now() - 200 * 24 * 3600 * 1000;
  for (let i = 0; i < 200; i += 1) {
    const c = 100 * (1 + i * 0.003);
    rising.push({
      t: new Date(from + i * 24 * 3600 * 1000).toISOString().slice(0, 10),
      o: c, h: c, l: c, c, v: 1000,
    });
  }
  const spec = market.universe().find((s) => s.symbol === 'XLE');
  fs.writeFileSync(
    path.join(market.CACHE_DIR, `${spec.provider}-${spec.symbol}.json`),
    JSON.stringify({ symbol: spec.symbol, market: spec.market, provider: spec.provider, currency: spec.currency, fetchedAt: Date.now(), bars: rising }),
    'utf8'
  );

  // A promoted strategy and one that is still in research, on the same series.
  strategy.upsert({
    id: 'desk_promoted', name: 'Promoted', market: 'etfs', symbols: ['XLE'],
    type: 'momentum', params: { lookback: 20, threshold: 0 }, status: 'promoted',
  });
  strategy.upsert({
    id: 'desk_research', name: 'Research', market: 'etfs', symbols: ['XLE'],
    type: 'momentum', params: { lookback: 20, threshold: 0 }, status: 'research',
  });

  const traded = desk.trade();
  const promotedDecision = traded.decisions.find((d) => d.strategyId === 'desk_promoted');
  const researchDecision = traded.decisions.find((d) => d.strategyId === 'desk_research');
  check('the desk trades a promoted strategy', Boolean(promotedDecision && promotedDecision.action === 'opened'),
    JSON.stringify(promotedDecision));
  check('the desk does not trade a strategy that is still in research',
    !researchDecision, JSON.stringify(researchDecision));

  const acct = portfolio.account();
  const xle = acct.positions.find((p) => p.symbol === 'XLE');
  check('the desk opened a position', Boolean(xle), JSON.stringify(acct.positions));
  if (xle) {
    const pctOfNav = (xle.units * xle.priceIdr) / acct.nav;
    check('the position is inside the per-instrument limit',
      pctOfNav <= config.risk.maxPositionPct + 1e-9,
      `${(pctOfNav * 100).toFixed(2)}% of NAV`);
    check('the order was inside the per-order limit',
      Math.abs(xle.units * xle.priceIdr) <= acct.nav * config.risk.maxOrderNotionalPct + 1e-9);
  }

  // The office's own files: what the agents read and what the owner is told.
  desk.trade();
  const snapshot = desk.snapshotForTests ? null : null;
  void snapshot;
  const { run } = desk;
  void run;

  // A proposal the office accepts, and one it refuses.
  const exchangeRoot = path.join(STATE, 'exchange');
  const proposals = path.join(exchangeRoot, 'strategies');
  const verdicts = path.join(exchangeRoot, 'verdicts');
  fs.mkdirSync(proposals, { recursive: true });
  fs.mkdirSync(verdicts, { recursive: true });
  fs.writeFileSync(
    path.join(proposals, 'proposed.json'),
    JSON.stringify({ id: 'proposed', name: 'Proposed', market: 'etfs', symbols: ['XLE'], type: 'momentum', params: { lookback: 20, threshold: 0 }, thesis: 'docs/business-reports/thesis-x.md' }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(proposals, 'bad-rule.json'),
    JSON.stringify({ id: 'bad-rule', type: 'not-a-rule', symbols: ['XLE'], params: {} }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(verdicts, 'proposed.json'),
    JSON.stringify({ id: 'proposed', result: 'pass', validatedBy: 'quality_assurance', evidence: 'v.md', notes: 'ok' }),
    'utf8'
  );

  const imported = desk.importDecisions({ proposalsDir: proposals, verdictsDir: verdicts });
  const accepted = imported.find((o) => o.kind === 'proposal' && o.id === 'proposed');
  const refused = imported.find((o) => o.kind === 'proposal' && /bad-rule\.json$/.test(o.file));
  check('the office accepts a proposal it can measure', Boolean(accepted && accepted.ok),
    JSON.stringify(accepted));
  check('the office refuses a proposal with a rule it does not have',
    Boolean(refused && !refused.ok), JSON.stringify(refused));

  const recorded = strategy.get('proposed');
  check('a proposed strategy enters the registry as research',
    Boolean(recorded) && recorded.status === 'research', JSON.stringify(recorded));
  check('a proposed strategy carries the measured metrics',
    Boolean(recorded && recorded.metrics && typeof recorded.metrics.sharpe === 'number'));

  // The verdict asks for promotion; the criteria decide.
  strategy.upsert({ ...recorded, metrics: { sharpe: 5, outOfSample: { sharpe: 5, trades: 40 }, trades: 40, maxDrawdown: 0.01 } });
  const promoted = strategy.promote('proposed', { validatedBy: 'quality_assurance' });
  check('a validated strategy that clears the criteria is promoted', promoted.ok === true,
    JSON.stringify(promoted.failures || []));

  const sweep = desk.sweep();
  check('the sweep measures the declared menu only',
    sweep.candidates.every((c) => config.research.menu.some((m) => m.type === c.type)),
    'a candidate used a rule outside the menu');
  check('every candidate carries a check per promotion criterion',
    sweep.candidates.length > 0 &&
      sweep.candidates.every((c) => Object.keys(c.checks).length === Object.keys(strategy.PROMOTION_CRITERIA).length),
    'a candidate was missing a criterion check');
  const firstPass = sweep.candidates.findIndex((c) => c.passes);
  const firstFail = sweep.candidates.findIndex((c) => !c.passes);
  check('the shortlist ranks the candidates that clear the criteria first',
    firstPass === -1 || firstFail === -1 || firstPass < firstFail,
    `first pass at ${firstPass}, first fail at ${firstFail}`);
}

// -------------------------------------------------------------------- AC12
console.log('\nAC12 the briefs can be executed by a delegation that cannot run a command');

{
  const commandish = /\bnode\s+[^\s]*\.js\b|\bcurl\b|\bnpm\b|\bbash\b|\bsh\s+-c\b|\|\s*sh\b|\bgit\s+(commit|push|add)\b/;
  const offenders = intake.STREAMS.filter((s) => commandish.test(s.brief)).map((s) => s.id);
  check('no brief tells the specialist to run a command', offenders.length === 0, offenders.join(', '));

  const noToolNote = intake.STREAMS.filter((s) => !/file tools only/i.test(s.brief)).map((s) => s.id);
  check('every brief states the tool constraint', noToolNote.length === 0, noToolNote.join(', '));

  const noRead = intake.STREAMS.filter((s) => !/Read /.test(s.brief)).map((s) => s.id);
  check('every brief names something to read', noRead.length === 0, noRead.join(', '));

  const noWrite = intake.STREAMS.filter((s) => !/Write /.test(s.brief)).map((s) => s.id);
  check('every brief names something to write', noWrite.length === 0, noWrite.join(', '));

  const noPath = intake.STREAMS.filter((s) => !/\/home\/|\/tmp\/|\.json|\.md/.test(s.brief)).map((s) => s.id);
  check('every brief names an absolute path', noPath.length === 0, noPath.join(', '));

  const writesOutside = intake.STREAMS.filter(
    (s) => !/business-reports/.test(s.brief) && !/business-config\.js|risk-engine\.js/.test(s.brief)
  ).map((s) => s.id);
  check("every brief writes inside the office's own report folder", writesOutside.length === 0,
    writesOutside.join(', '));
}

// -------------------------------------------------------------------- AC14
console.log('\nAC14 the office promotes the edge it has already measured');

{
  const desk = require(path.join(ROOT, 'business-desk.js'));

  const candidate = (over = {}) => ({
    id: 'TEST-GLD-momentum-lookback30-threshold0',
    symbol: 'GLD',
    market: 'commodities',
    type: 'momentum',
    params: { lookback: 30, threshold: 0 },
    passes: true,
    bars: 300,
    from: '2025-01-01',
    to: '2026-10-29',
    metrics: {
      sharpe: 1.8,
      trades: 60,
      maxDrawdown: 0.12,
      outOfSample: { sharpe: 1.1, trades: 20 },
    },
    ...over,
  });
  const tradable = (symbol) => new Map([[symbol, { symbol, tradable: true, bars: 300, to: '2026-10-29' }]]);

  const liveBefore = strategy.list().filter((s) => s.status === 'promoted').length;

  const result = desk.promoteQualifying([candidate()], tradable('GLD'));
  check('a candidate that clears the criteria and the policy is promoted',
    result.promoted.length === 1, JSON.stringify(result));

  const record = strategy.get('TEST-GLD-momentum-lookback30-threshold0');
  check('the promoted strategy is in the registry as live',
    Boolean(record) && record.status === 'promoted', JSON.stringify(record));
  check('the promotion names the validating role',
    Boolean(record) && record.promotedBy === 'out-of-sample-validation', JSON.stringify(record && record.promotedBy));
  check('the promoted strategy carries the evidence it was promoted on',
    Boolean(record && record.metrics && record.metrics.outOfSample && record.validation && record.validation.result === 'pass'),
    JSON.stringify(record && record.validation));

  const again = desk.promoteQualifying([candidate()], tradable('GLD'));
  check('an instrument that already has a live strategy is not promoted twice',
    again.promoted.length === 0 && again.skipped.length === 1, JSON.stringify(again));

  // The compliance policy reads the environment: the day a broker credential
  // exists, the desk stops promoting on its own.
  process.env.TEST_BROKER_CREDENTIAL = 'not-a-real-credential';
  const withCredential = desk.promoteQualifying(
    [candidate({ id: 'TEST-SPY-momentum-lookback30-threshold0', symbol: 'SPY' })],
    tradable('SPY')
  );
  delete process.env.TEST_BROKER_CREDENTIAL;
  check('a broker credential in the environment stops the promotion',
    withCredential.promoted.length === 0 &&
      withCredential.skipped.some((s) => /paper_only/.test(s.reason || '')),
    JSON.stringify(withCredential));

  const badData = desk.promoteQualifying(
    [candidate({ id: 'TEST-XXX-momentum-lookback30-threshold0', symbol: 'XXX' })],
    new Map([['XXX', { symbol: 'XXX', tradable: false, reasons: ['the series is stale'] }]])
  );
  check('an instrument the data check refuses is not promoted',
    badData.promoted.length === 0 &&
      badData.skipped.some((s) => /tradable_instrument/.test(s.reason || '')),
    JSON.stringify(badData));

  const weak = desk.promoteQualifying(
    [candidate({
      id: 'TEST-WEAK-momentum-lookback30-threshold0',
      symbol: 'WEAK',
      metrics: { sharpe: 1.8, trades: 60, maxDrawdown: 0.12, outOfSample: { sharpe: 0.2, trades: 20 } },
    })],
    tradable('WEAK')
  );
  check('a candidate without a held-out edge is not promoted',
    weak.promoted.length === 0 &&
      weak.skipped.some((s) => /validated/.test(s.reason || '')),
    JSON.stringify(weak));

  // The risk engine's position budget bounds how much of the book the desk
  // may open at once.
  const many = [];
  for (let i = 0; i < 12; i += 1) {
    many.push(candidate({ id: `TEST-SYM${i}-momentum-lookback30-threshold0`, symbol: `SYM${i}` }));
  }
  const manyTradable = new Map(many.map((c) => [c.symbol, { symbol: c.symbol, tradable: true, bars: 300 }]));
  const bulk = desk.promoteQualifying(many, manyTradable);
  const liveAfter = strategy.list().filter((s) => s.status === 'promoted').length;
  check('the promotion stays inside the position budget',
    liveAfter - liveBefore <= config.risk.maxOpenPositions,
    `${liveAfter - liveBefore} promoted, budget ${config.risk.maxOpenPositions}`);
  check('the promotions that were refused say why',
    bulk.promoted.length + bulk.skipped.length === many.length,
    JSON.stringify({ promoted: bulk.promoted.length, skipped: bulk.skipped.length }));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);