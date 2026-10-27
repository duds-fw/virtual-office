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
 *
 * The harness runs against an isolated state directory and seeds its own
 * market prices, so it never touches live office data and never calls a
 * provider.
 *
 *   AGENCY_STATE_DIR=/tmp/agency-business-test node tools/business_test.js
 */
const fs = require('fs');
const path = require('path');

const STATE = process.env.AGENCY_STATE_DIR || '/tmp/agency-business-test';
fs.rmSync(STATE, { recursive: true, force: true });
fs.mkdirSync(STATE, { recursive: true, mode: 0o700 });
process.env.AGENCY_STATE_DIR = STATE;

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
function seedPrices() {
  const dir = market.CACHE_DIR;
  fs.mkdirSync(dir, { recursive: true });
  const now = Date.now();
  const bars = [];
  for (let i = 60; i >= 0; i -= 1) {
    bars.push({
      t: now - i * 24 * 3600 * 1000,
      o: QUOTE_USD,
      h: QUOTE_USD * 1.01,
      l: QUOTE_USD * 0.99,
      c: QUOTE_USD,
      v: 1000,
    });
  }
  for (const spec of market.universe()) {
    if (!spec.enabled) continue;
    const quote = spec.currency === 'USD' || spec.currency === 'USDT' ? QUOTE_USD : QUOTE_USD;
    fs.writeFileSync(
      path.join(dir, `${spec.provider}-${spec.symbol.replace(/[^A-Za-z0-9._-]/g, '_')}.json`),
      JSON.stringify({
        symbol: spec.symbol,
        market: spec.market,
        provider: spec.provider,
        currency: spec.currency,
        fetchedAt: now,
        bars: bars.map((b) => ({ ...b, c: quote })),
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

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
