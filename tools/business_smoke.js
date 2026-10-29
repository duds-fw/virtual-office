'use strict';
/** Ad-hoc smoke test of the business core. */
const { prepareState } = require('./test-state');
// This smoke test resets a portfolio, so it may only ever run against scratch
// state. The guard decides: the office's live book is never reset, whatever
// the environment says.
prepareState('/tmp/agency-business-smoke');

const portfolio = require('../portfolio');
const risk = require('../risk-engine');
const strategy = require('../strategy');
const market = require('../market-data');

console.log('--- market data ---');
console.log('AAPL last:', market.lastPrice('AAPL'), 'IDR/USD:', market.idrPerUsd());

console.log('\n--- portfolio reset & open ---');
portfolio.reset();
let acct = portfolio.account();
console.log('NAV:', acct.nav, 'cash:', acct.cash);

const sized = portfolio.sizeFromPct('AAPL', 0.2);
console.log('sized AAPL 20%:', JSON.stringify({ units: sized.units, notional: Math.round(sized.notionalIdr) }));

console.log('\n--- risk: no strategy -> must reject ---');
let v = risk.checkOrder({ symbol: 'AAPL', side: 'buy', units: sized.units });
console.log('allowed:', v.allowed, 'violations:', v.violations.map((x) => x.rule));

console.log('\n--- backtest a real strategy ---');
const bars = market.series('AAPL');
for (const spec of [
  { type: 'trend', params: { fast: 20, slow: 60 } },
  { type: 'momentum', params: { lookback: 20, threshold: 0.02 } },
  { type: 'mean_reversion', params: { period: 20, entry: 2 } },
  { type: 'buy_hold', params: {} },
]) {
  const ev = strategy.evaluate(bars, spec);
  if (!ev.ok) { console.log(spec.type, 'FAILED', ev.reason); continue; }
  console.log(
    `${spec.type.padEnd(15)} sharpe=${ev.metrics.sharpe.toFixed(2)} oos=${ev.metrics.outOfSample.sharpe.toFixed(2)} ` +
    `trades=${ev.metrics.trades}/${ev.metrics.outOfSample.trades} maxDD=${(ev.metrics.maxDrawdown * 100).toFixed(1)}% ` +
    `ret=${(ev.metrics.totalReturn * 100).toFixed(1)}% hit=${(ev.metrics.hitRate * 100).toFixed(0)}%`
  );
}

console.log('\n--- promotion gate: a weak strategy must NOT be promoted ---');
const weak = strategy.evaluate(bars, { type: 'trend', params: { fast: 20, slow: 60 } });
strategy.upsert({
  id: 'smoke-weak',
  name: 'Weak trend AAPL',
  market: 'equities',
  symbols: ['AAPL'],
  params: { type: 'trend', fast: 20, slow: 60 },
  status: 'research',
  metrics: weak.metrics,
  validation: { result: 'pass', validatedBy: 'qa' },
});
let promo = strategy.promote('smoke-weak', { validatedBy: 'qa' });
console.log('promote weak:', promo.ok, promo.ok ? 'UNEXPECTED' : promo.failures);

console.log('\n--- promotion gate: a qualifying strategy is promoted ---');
strategy.upsert({
  id: 'smoke-good',
  name: 'Qualifying strategy',
  market: 'equities',
  symbols: ['AAPL'],
  params: { type: 'momentum', lookback: 20, threshold: 0.02 },
  status: 'research',
  metrics: {
    sharpe: 1.4,
    maxDrawdown: 0.12,
    trades: 40,
    outOfSample: { sharpe: 0.9, trades: 14 },
  },
  validation: { result: 'pass', validatedBy: 'qa' },
});
promo = strategy.promote('smoke-good', { validatedBy: 'qa' });
console.log('promote good:', promo.ok, promo.ok ? '' : promo.failures);

console.log('\n--- risk: promoted strategy -> allowed ---');
v = risk.checkOrder({ symbol: 'AAPL', side: 'buy', units: sized.units, strategyId: 'smoke-good' });
console.log('allowed:', v.allowed, 'violations:', v.violations.map((x) => `${x.rule}:${x.detail}`), 'warnings:', v.warnings.map((x) => x.rule));

console.log('\n--- execute ---');
const res = risk.submitOrder({ symbol: 'AAPL', side: 'buy', units: sized.units, strategyId: 'smoke-good' });
console.log('ok:', res.ok, res.ok ? `filled ${res.fill.units} @ ${res.fill.priceIdr.toFixed(2)} IDR` : res.reason);
acct = portfolio.account();
console.log('NAV:', Math.round(acct.nav), 'cash:', Math.round(acct.cash), 'gross%:', (acct.gross / acct.nav).toFixed(3), 'pos:', acct.openPositions);

console.log('\n--- over-limit order -> must reject ---');
const big = portfolio.sizeFromPct('MSFT', 0.5);
const v2 = risk.checkOrder({ symbol: 'MSFT', side: 'buy', units: big.units, strategyId: 'smoke-good' });
console.log('allowed:', v2.allowed, 'violations:', v2.violations.map((x) => `${x.rule}=${x.value?.toFixed?.(3)}>${x.limit}`));

console.log('\n--- close position -> allowed ---');
const pos = acct.positions[0];
const v3 = risk.checkOrder({ symbol: 'AAPL', side: 'sell', units: pos.units, strategyId: 'smoke-good' });
console.log('allowed:', v3.allowed, 'violations:', v3.violations.map((x) => x.rule));

const res2 = risk.submitOrder({ symbol: 'AAPL', side: 'sell', units: pos.units, strategyId: 'smoke-good' });
console.log('close ok:', res2.ok);
acct = portfolio.account();
console.log('NAV after close:', Math.round(acct.nav), 'realized:', Math.round(acct.realizedPnl), 'fees:', Math.round(acct.feesPaid), 'positions:', acct.openPositions);

console.log('\n--- kill switch blocks everything ---');
risk.setKillSwitch(true, 'smoke test');
const v4 = risk.checkOrder({ symbol: 'AAPL', side: 'buy', units: sized.units, strategyId: 'smoke-good' });
console.log('allowed:', v4.allowed, 'violations:', v4.violations.map((x) => x.rule));
risk.setKillSwitch(false);

console.log('\n--- equity curve ---');
portfolio.markToMarket('2026-10-28');
console.log('curve points:', portfolio.load().equityCurve.length);
