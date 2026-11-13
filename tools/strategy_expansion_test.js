'use strict';
/**
 * tools/strategy_expansion_test.js — Test new strategy types
 */

const path = require('path');
const strategy = require('../strategy');

// Generate sample bars (synthetic data)
function generateBars(count, startPrice = 100, volatility = 0.02) {
  const bars = [];
  let price = startPrice;
  for (let i = 0; i < count; i++) {
    const change = (Math.random() - 0.5) * 2 * volatility;
    price = price * (1 + change);
    bars.push({
      c: price,
      o: price * (1 + (Math.random() - 0.5) * 0.01),
      h: price * (1 + Math.abs(Math.random() * 0.01)),
      l: price * (1 - Math.abs(Math.random() * 0.01)),
      v: Math.floor(Math.random() * 1e6),
    });
  }
  return bars;
}

let passed = 0;
let failed = 0;

function check(name, condition, details = '') {
  if (condition) {
    console.log(`  ✓ ${name}`);
    passed++;
  } else {
    console.error(`  ✗ ${name}${details ? ' — ' + details : ''}`);
    failed++;
  }
}

console.log('\n=== New Strategy Expansion Tests ===\n');

const bars = generateBars(500);
const newStrategies = [
  { type: 'rsi_momentum', params: { period: 14, overbought: 70, oversold: 30 } },
  { type: 'bollinger_bands', params: { period: 20, stddev_mult: 2 } },
  { type: 'multi_momentum', params: { fast_lookback: 10, slow_lookback: 30, threshold: 0.01 } },
  { type: 'dual_ma_crossover', params: { fast: 12, slow: 26 } },
];

console.log('1. Backtest new strategies\n');
for (const spec of newStrategies) {
  try {
    const result = strategy.backtest(bars, { type: spec.type, params: spec.params });
    check(
      `backtest ${spec.type}`,
      result.ok && result.metrics && result.metrics.sharpe !== undefined
    );
    if (result.ok) {
      console.log(
        `    → Sharpe: ${result.metrics.sharpe.toFixed(2)}, Trades: ${result.metrics.trades}`
      );
    }
  } catch (e) {
    check(`backtest ${spec.type}`, false, e.message);
  }
}

console.log('\n2. Strategy signal generation\n');
for (const spec of newStrategies) {
  try {
    const weights = strategy.backtest(bars, { type: spec.type, params: spec.params });
    check(`${spec.type} generates valid results`, weights.ok === true);
  } catch (e) {
    check(`${spec.type} generates valid results`, false, e.message);
  }
}

console.log('\n3. Compare performance across new strategies\n');
const results = {};
for (const spec of newStrategies) {
  try {
    const result = strategy.backtest(bars, { type: spec.type, params: spec.params });
    if (result.ok) {
      results[spec.type] = result.metrics.sharpe;
    }
  } catch (e) {
    // skip
  }
}

const sorted = Object.entries(results).sort((a, b) => b[1] - a[1]);
for (const [name, sharpe] of sorted) {
  console.log(`  ${name}: ${sharpe.toFixed(2)}`);
}
check('all strategies computed', sorted.length === newStrategies.length);

console.log('\n=== Summary ===');
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
