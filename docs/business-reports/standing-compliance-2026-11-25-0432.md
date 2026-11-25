# Standing compliance patrol — 2026-11-25 04:32

Source: `state/business-snapshot.json`, generatedAt `1795581129917`.

## Orders / promotion evidence
- 28 orders; all 28 carry `riskApproval`.
- `backingStrategy.promotedAt` present on 2/28: GLD-momentum-lookback30-threshold0 (1795154863611) and IWM-mean_reversion-entry1-5-period10 (1795066165915, an exit).
- `measured.reduceOnly === true`: 11 exits; risk-opening (`false`/`null`): 17.
- Promoted evidence among risk-opening: 1/17; missing: 16/17 (computed from order records, not assumed).

## Desk decisions (7)
- Skipped — no entry signal: XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30.
- Skipped — already at target: GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02.
- Refused — CL-mean_reversion-entry1-period10: data integrity, 30.7% of expected sessions missing.

## Limits / safety
- Limits: position ≤0.20 NAV, gross ≤1.00, leverage ≤2, drawdown ≤0.25, daily loss ≤0.05, positions ≤6, trades/day ≤20, order ≥IDR 5,000 and ≤0.20 NAV.
- Observed: max position ≈15.1% NAV, gross/leverage ≈30.1%, drawdown 6.66%, net −IDR 15.10 (≈0.0016% NAV), positions 2, tradesToday 0, smallest order IDR 5,070.14, max orderPctOfNav ≈15.0%. Inside limits; none loosened.
- `risk.killSwitch: false`; no live-trading/real-capital flag present or enabled. Capital IDR 1,000,000 is simulated; all orders `source: "desk"`, filled on simulated book.

## Integrity gaps
- `refusalCount: 0`, `refusals: []` vs the CL desk refusal above — reporting gap.
- `validation.result: "pass"` with nested `validation.refused` and non-null `demotedAt`: XLE-trend-fast10-slow20 (−0.97 OOS Sharpe), XOM-trend-fast15-slow20 (−0.24), XOM-trend-fast10-slow40 (0.40; 24 trades), JPM-mean_reversion-entry1-5-period10 (0.55 Sharpe). Stale passes.
- `demotions: []` contradicts non-null `demotedAt` on those four and five more records; no demotion is logged.
- All 7 decision ids, all promotion ids and order-side strategy refs resolve in `strategies[]`; no orphan ids.

Verdict: Limits respected and kill switch off, but promotion evidence, refusals and demotions are mislogged.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
