# Independent Validation — XLE-trend-fast10-slow20 (2026-11-03)

Candidate: XLE-trend-fast10-slow20 — symbol XLE, market etfs, provider nasdaq, quote currency USD, type trend, rule fast=10 / slow=20 (fast/slow SMA crossover).
Validated by: quality_assurance (Broker-Dealer Compliance). Promotion is simulation-only: paper capital, no live broker, no real money.

## Measured criteria
Thresholds are the office's five promotion criteria. The candidate record carries no separate `inSample` sub-record, so the in-sample figures below are the record's own top-level `metrics` fields — the same fields the office's `checks` object scores; no independent IS split is present to quote.

1. In-sample Sharpe >= 1.0 — **true**: measured 1.8142787127347912 (record `metrics.sharpe`).
2. Max drawdown <= 25% — **true**: measured 0.13941966597794136 = 13.94% (record `metrics.maxDrawdown`).
3. In-sample trades >= 30 — **true**: measured 61 (record `metrics.trades`).
4. Out-of-sample Sharpe >= 0.5 — **true**: measured 2.2572577440528554 (record `metrics.outOfSample.sharpe`).
5. Out-of-sample trades >= 10 — **true**: measured 14 (record `metrics.outOfSample.trades`).

All five criteria are met; the record's own `checks` object is true on all five and `passes` is true.

## Evidence reviewed
- `state/business-candidates.json`, record id `XLE-trend-fast10-slow20` (the only source of the numbers above).
- Coverage in that record: 290 bars, 2025-09-08 to 2026-10-30.
- Record `checks`: sharpe true, outOfSampleSharpe true, trades true, outOfSampleTrades true, drawdown true; `passes: true`.
- Supersedes the earlier verdict evidence link (`validation-2026-10-29.md`, a validation of XOM-trend-fast10-slow30) and its quoted figures (OOS Sharpe 1.305, max drawdown 13.94%), which matched neither that document nor this strategy's recorded metrics.

## Main risks
- Concentration: a single-instrument rule on one ETF (XLE); the office position limit is the only diversification control.
- Sample depth: only 14 out-of-sample trades, so the OOS Sharpe of 2.2573 is estimated on a thin hold-out and may not persist.
- No separate in-sample split is present in the candidate record, so in-sample and full-sample figures cannot be distinguished from this evidence alone.

## Verdict
pass
