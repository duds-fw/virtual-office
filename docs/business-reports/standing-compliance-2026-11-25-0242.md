# Standing compliance patrol — 2026-11-25 02:42

Source: `state/business-snapshot.json` (generatedAt 1795574529863). Checked against the snapshot's own rules.

## Orders
- 28 orders; 28 with `riskApproval`; 2 with `backingStrategy.promotedAt`.
- `measured.reduceOnly: true` = 11 exits; `false`/`null` = 17 risk-opening orders.
- Promoted evidence on risk-opening orders: 1 (`ord_mwu2xtwj001`). Missing: **16 of 17 risk-opening orders**. The other backed order (`ord_mwn41qbt001`) is a reduce-only exit.
- 28 fills, one per order; all `source: desk`, `status: filled`.

## Desk decisions (7)
- Skipped (no entry signal): XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30.
- Skipped (already at target): GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02.
- Refused: CL-mean_reversion-entry1-period10 — data integrity: 30.9% of expected sessions missing.
- Gap: `refusalCount: 0`, `refusals: []` vs the recorded CL refusal.

## Hard limits vs state
- Limits: position 0.2, gross 1, leverage 2, drawdown 0.25, daily loss 0.05, positions 6, daily trades 20, min notional 5000 IDR, order 0.2 NAV.
- Observed: max position 15.5% NAV; gross 30.4%; leverage 0.304; drawdown 7.19%; daily net -0.57%; 2 positions; 0 trades today; min order 5,070 IDR; max order 15.01% NAV. All within limits; none loosened.

## Kill switch / mode
- `risk.killSwitch: false`; no live-trading/real-capital enablement field set true; 1,000,000 IDR simulated book.

## Strategies (16 ids verified)
- XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.
- All order/decision/promotion ids resolve to these; no unknown ids.
- `validation.result: "pass"` + nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 (4). **Contradicts** `demotions: []`; 10 records carry `demotedAt`.

Verdict: reporting/evidence gaps only — no limit breach; kill switch off, simulated book; backing evidence and refusal counts need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
