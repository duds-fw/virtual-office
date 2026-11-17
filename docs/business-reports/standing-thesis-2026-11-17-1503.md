# Standing Thesis Refresh — 2026-11-17 15:03

**Measured:** 40 candidates recorded in `state/business-candidates.json` (1,107 configurations evaluated; menu size 41); the strongest is `IWM-mean_reversion-entry1-5-period10`.

**Source:** `state/business-candidates.json` (date 2026-11-17). Screening criteria as recorded: `minSharpe` 1, `maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10, `requireOutOfSampleSharpe` 0.5. Three of the 40 recorded candidates pass all five checks.

## Thesis

The leading candidate is `IWM-mean_reversion-entry1-5-period10` — a mean-reversion strategy (period 10, entry 1.5) on IWM, classified `etfs`, provider `nasdaq`, USD, over 296 bars from 2025-09-15 to 2026-11-16. Its recorded in-sample metrics are sharpe 1.6479, sortino 2.7684, total return 0.2008, max drawdown 0.0437, 67 trades, hit rate 0.5672, profit factor 7.48, turnover 109.23%. Out-of-sample: sharpe 1.2741, total return 0.0399, max drawdown 0.0370, 20 trades. It ranks first because it is the only recorded candidate that clears every criterion with the widest margins on the evidence volume that carries the decision: it has the highest in-sample sharpe of the three passers, the most in-sample trades (67) and by far the most out-of-sample trades (20, against a minimum of 10), while keeping drawdown at 0.0437 — inside the recorded 0.25 ceiling that matches the office's 25% drawdown limit. Its out-of-sample sharpe of 1.2741 is the lowest of the three passers, and that is the one number that argues against it.

## Runners-up

- `AAPL-trend-fast10-slow20` — trend (fast 10, slow 20) on AAPL, equities, nasdaq, 296 bars 2025-09-15 to 2026-11-16. In-sample sharpe 1.1643, sortino 1.2551, return 0.2640, drawdown 0.1237, 40 trades, hit rate 0.75, profit factor 11.25; out-of-sample sharpe 1.6928, 11 trades, drawdown 0.0488. Passes all five checks. To be promoted it needs more out-of-sample trades (11 against the minimum of 10) and independent validation, plus the drawdown confirmation a 0.1237 in-sample drawdown implies.
- `JPM-mean_reversion-entry1-5-period10` — mean reversion (period 10, entry 1.5) on JPM, equities, nasdaq, 296 bars 2025-09-15 to 2026-11-16. In-sample sharpe 1.0005, sortino 1.5256, return 0.1107, drawdown 0.0521, 64 trades, hit rate 0.4375; out-of-sample sharpe 1.9181, 13 trades, drawdown 0.0234. Passes all five checks. It needs independent validation and a re-measure: in-sample sharpe 1.0005 sits 0.0005 above the 1.0 threshold, so its pass has almost no margin.
- `CL-mean_reversion-entry1-5-period10` — mean reversion on CL, futures, alphavantage, 109 bars 2026-06-12 to 2026-11-16. Highest raw in-sample sharpe of the 40 (2.1595) with sortino 4.8375, drawdown 0.0185, 21 trades; out-of-sample sharpe 1.9251 on 6 trades. It is rejected by the recorded criteria: 21 trades is below `minTrades` 30 and 6 out-of-sample trades is below `minOutOfSampleTrades` 10. It needs a longer history and more trades before it could be reconsidered.

## Blockers to promotion

- `IWM-mean_reversion-entry1-5-period10`: no unmet screening criterion — `checks` are all true and `passes` is true. The file records no independent-validation result, no position size, no leverage, no order size and no open-position count for this candidate: **not recorded**. Promotion is blocked by the absence of independent validation, not by a failed metric.
- `AAPL-trend-fast10-slow20`: no unmet screening criterion; out-of-sample sample is thin at 11 trades (minimum 10) and in-sample drawdown is 0.1237. Independent validation: not recorded.
- `JPM-mean_reversion-entry1-5-period10`: no unmet screening criterion; in-sample sharpe margin over the 1.0 threshold is 0.0005. Independent validation: not recorded.
- `CL-mean_reversion-entry1-5-period10`: unmet `minTrades` (21 < 30) and unmet `minOutOfSampleTrades` (6 < 10); `passes` is false.
- `CL-momentum-lookback20-threshold0-02` — the strongest rejected momentum line (in-sample sharpe 1.0915, out-of-sample sharpe 3.7980): unmet `minTrades` (24 < 30) and unmet `minOutOfSampleTrades` (7 < 10); `passes` is false.
- `NVDA-momentum-lookback20-threshold0`: out-of-sample sharpe 1.9651 on 30 trades, but in-sample sharpe −0.2826 and drawdown 0.4720 — unmet `minSharpe` and unmet `maxDrawdown`; `passes` is false.

## Scope

No strategy is promoted by this refresh. Promotion requires independent validation first, and then only into simulated trading — no live trading, no real capital, no real-money credentials. The office risk limits are unchanged by this note (one instrument 20% of NAV, whole book 100% of NAV, leverage 2x, drawdown 25%, max 6 open positions, 20 trades/day, one order 20% of NAV); the candidate file records no sizing or leverage fields, so nothing here asserts a looser limit.
