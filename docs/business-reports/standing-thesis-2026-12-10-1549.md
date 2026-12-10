# Standing Thesis Refresh — 2026-12-10 15:49

**Measured:** 40 candidates in `state/business-candidates.json` (2026-12-10, generatedAt 1796875163328; menu 41, 1,148 configurations evaluated). Criteria: minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5. Four candidates pass all five checks (AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0).

## Strongest candidate now

`IWM-mean_reversion-entry1-5-period10` (IWM, etfs, nasdaq, USD, 312 bars 2025-09-15 to 2026-12-09; params period 10, entry 1.5) leads the passing set on in-sample risk-adjusted quality: sharpe 1.5002, sortino 2.1164, total return 0.2028, max drawdown 0.0437, 70 trades, hit rate 0.5714, profit factor 7.653, turnover 114.05%. Out-of-sample (from metrics.outOfSample): sharpe 0.7372, total return 0.0289, max drawdown 0.0370, 21 trades — above the recorded floors but materially below in-sample sharpe. It has the highest in-sample sharpe and the lowest drawdown of the four passers while carrying 21 OOS trades.

## What would change the call

The call flips if a refreshed run shows OOS sharpe <= 0.5, OOS trades < 10, or drawdown > 0.25; if independent validation rejects the rule; or if another passer (e.g. GLD-momentum-lookback30-threshold0, in-sample sharpe 1.1668, return 0.4168, drawdown 0.1387, 102 trades) demonstrates stronger out-of-sample durability on the same evidence standard. Independent validation: not recorded in the candidates file. No position size, leverage, order size, or open-position count is recorded for this candidate.

## Scope

No strategy is promoted by this refresh. Promotion requires independent validation and then only simulated trading — no live trading, no real capital, no real-money credentials. Office risk limits unchanged (one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max 6 open positions, 20 trades/day, one order 20% NAV); no looser limit is asserted.
