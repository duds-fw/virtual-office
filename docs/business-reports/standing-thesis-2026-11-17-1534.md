# Standing Thesis Refresh — 2026-11-17 15:34

**Measured:** `state/business-candidates.json` (date 2026-11-17): 40 recorded candidates from 1,107 evaluated configurations, menu size 41; screening criteria as recorded — `minSharpe` 1, `maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10, `requireOutOfSampleSharpe` 0.5; exactly three candidates pass all five checks.

**Source:** `/home/stocks/state/business-candidates.json`. Format follows the 15:03 refresh.

## Thesis

The strongest candidate is still `IWM-mean_reversion-entry1-5-period10` — mean reversion (period 10, entry 1.5) on IWM, `etfs`, provider `nasdaq`, USD, 296 bars from 2025-09-15 to 2026-11-16. In-sample: sharpe 1.6479, sortino 2.7684, total return 0.2008, max drawdown 0.0437, 67 trades, hit rate 0.5672, profit factor 7.48, turnover 109.23%. Out-of-sample: sharpe 1.2741, total return 0.0399, drawdown 0.0370, 20 trades. It leads on the two numbers that carry most of the evidence weight: the highest in-sample sharpe of the three passers (against a 1.0 threshold) and by far the largest out-of-sample sample (20 trades, against a minimum of 10), while holding drawdown at 0.0437 — the lowest of the three — inside the recorded 0.25 ceiling. The argument against it is unchanged: its out-of-sample sharpe of 1.2741 is the lowest of the three passers (AAPL 1.6928, JPM 1.9181), so the ranking rests on evidence volume and in-sample breadth, not on out-of-sample risk-adjusted return.

**The single fact that would change the call:** an independent-validation result for `IWM-mean_reversion-entry1-5-period10` that fails to reproduce its out-of-sample sharpe of 1.2741 on 20 trades would drop it below `AAPL-trend-fast10-slow20` (out-of-sample sharpe 1.6928 on 11 trades), and the standing leader would change.

**Blockers:** independent validation is not recorded for any candidate in the file, so nothing here is promotable and nothing is promoted — promotion would follow validation and would be into simulated trading only. Thin margins remain where the file shows them: `JPM-mean_reversion-entry1-5-period10` clears `minSharpe` by 0.0005 (1.0005) and `AAPL-trend-fast10-slow20` has only 11 out-of-sample trades against the minimum of 10, with a 0.1237 in-sample drawdown. The leading rejected line, `CL-mean_reversion-entry1-5-period10` (in-sample sharpe 2.1595, out-of-sample sharpe 1.9251), fails on `minTrades` (21 < 30) and `minOutOfSampleTrades` (6 < 10) and needs a longer history before reconsideration.

## Scope

No strategy is promoted by this refresh, and no live trading, real capital or real-money credentials are in scope. Office risk limits are unchanged; the candidate file records no sizing, leverage or position fields.
