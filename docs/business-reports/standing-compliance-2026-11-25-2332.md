# Standing compliance patrol — 2026-11-25 23:32

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795563129789).

## Orders / promoted evidence
- 28 orders; 28 have `riskApproval`; 2 have `backingStrategy.promotedAt` (GLD `ord_mwu2xtwj001`, IWM `ord_mwn41qbt001`).
- `measured.reduceOnly`: 11 reduceOnly exits (true), 17 risk-opening (false/null).
- Risk-opening with promoted evidence: 1/17. **16 of 17 risk-opening orders lack promoted evidence.**

## Desk decisions (7: 6 skipped, 1 refused)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- **CL-mean_reversion-entry1-period10 / CL — refused: data integrity, 30.9% of expected sessions missing.**
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed (no limit loosened)
- Position ≤0.20: AAPL 0.149, GLD 0.155. Gross ≤1.00: 0.304 (282,488.57/928,144.25). Leverage ≤2: 0.304.
- Drawdown ≤0.25: 0.0719. Daily loss ≤0.05: no daily-loss field; net -0.0057 of NAV, tradesToday 0; no observed breach.
- Open positions ≤6: 2. Daily trades ≤20: 0. Min notional 5,000: lowest order 5,383.52 IDR. Max order ≤0.20 NAV: highest 0.15014.
- All observed values within configured limits.

## Safety state
- `risk.killSwitch: false` (`risk-kill-switch`); no live-trading or real-capital enablement field exists; two strategy notes say `paper_only`. All 28 orders `source: desk`, `status: filled` in the simulated book.

## Reporting gaps
- `refusalCount: 0`, `refusals: []` contradict the recorded CL refusal (reporting gap).
- `validation.result: "pass"` + nested `validation.refused` + `demotedAt` on 4 records: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. This contradicts top-level `demotions: []` (10 strategies carry non-null `demotedAt`).
- All 16 `strategies[].id` verified; every id in decisions (7), promotions (5 distinct), order reasons, `strategyId` and `backingStrategy.id` resolves. No unknown ids.

Verdict: limits and kill switch hold; evidence, demotion and refusal records need repair.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
