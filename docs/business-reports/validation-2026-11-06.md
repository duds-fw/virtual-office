# Validation — 2026-11-06

Candidate validated: `XOM-trend-fast15-slow20` (XOM equities/NASDAQ, trend fast 15 / slow 20), measured 290 bars 2025-09-11 to 2026-11-04. Evidence checked: `/home/stocks/state/business-candidates.json`, `/home/stocks/state/business-snapshot.json`, `/home/stocks/virtual-office/docs/business-reports/standing-thesis-2026-11-06-0415.md`, and `/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-06.md`.

Promotion criteria vs measured metrics:
- Sharpe 1.7715 >= 1 (minSharpe) — true
- Max drawdown 0.1345 <= 0.25 (maxDrawdown) — true
- Trades 81 >= 30 (minTrades) — true
- Out-of-sample Sharpe 0.6079 >= 0.5 (requireOutOfSampleSharpe) — true
- Out-of-sample trades 19 >= 10 (minOutOfSampleTrades) — true

Additional measured detail: total return 51.51% (in-sample 37.09%), Sortino 2.1146, out-of-sample return 3.77%, out-of-sample max drawdown 9.60%. Candidate record checks (sharpe, outOfSampleSharpe, trades, outOfSampleTrades, drawdown) all read true and `passes: true`. Snapshot corroborates the same strategy with identical measured aggregates and a passing QA validation filed 2026-11-05.

Verdict: PASS. The candidate clears all five configured promotion criteria on measured data. Caution stands: the out-of-sample Sharpe of 0.6079 rests on 19 trades and sits only 0.108 above the floor, so the edge may be regime-specific or over-fit to the 290-bar window. No criterion is failed; promotion-level (not strategic) approval only. Candidate was independently re-validated against the measured candidate file, not just the thesis claim.