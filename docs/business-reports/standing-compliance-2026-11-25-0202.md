# Standing compliance patrol — 2026-11-25 02:02 (task_q3iv5q)

Source: `state/business-snapshot.json` (generatedAt 1795572129858). Read-only patrol.

## Orders and promotion evidence
- 28 orders; all 28 carry `riskApproval`.
- 2 approvals carry `backingStrategy` with `promotedAt`: `ord_mwu2xtwj001` (GLD) and `ord_mwn41qbt001` (IWM).
- 11 orders have `riskApproval.measured.reduceOnly: true` (reduceOnly exits); 17 have `reduceOnly` false/null (risk-opening).
- 16 of 17 risk-opening orders lack promoted evidence (`backingStrategy.promotedAt`); the sole exception is `ord_mwu2xtwj001`.

## Desk decisions (7)
- XOM-trend-fast10-slow30 — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 — skipped: no entry signal.
- AAPL-trend-fast10-slow20 — skipped: already at target.
- CL-mean_reversion-entry1-period10 — **refused** (by name): data integrity, 30.9% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 — skipped: already at target.

## Hard limits vs observed state (no limit loosened)
- Position 0.20 vs worst observed 0.15013 (current 0.155): within.
- Gross 1.00 and leverage 2.00 vs worst observed 0.74959 (current 0.30436): within.
- Drawdown 0.25 vs observed 0.07186: within. Daily loss 0.05 vs current net/nav -0.00567 and worst recorded order-time change -0.0485: within.
- Open positions 6 vs worst observed 5 (current 2); daily trades 20 vs worst observed 3 (current `risk.tradesToday: 0`): within.
- Min notional 5000 IDR vs smallest observed 5070.14; max order 0.20 of NAV vs largest observed 0.15013: within.
- `risk.killSwitch: false` (not engaged). No live-trading or real-capital flag is enabled or present; orders are desk-sourced with simulated fills, capital is 1,000,000 IDR paper, and strategy notes assert `paper_only`.

## Record gaps
- `refusalCount: 0` and `refusals: []` contradict the recorded CL-mean_reversion-entry1-period10 desk refusal: a reporting gap.
- 4 records have `validation.result: "pass"` while also carrying nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. This contradicts top-level `demotions: []`; the ledger does not reconcile.
- All 16 strategy ids in the file were verified; every id referenced by orders, decisions and promotions resolves to one of those records.

Verdict: hard limits and kill-switch state are clean, but promotion evidence, refusal counts and the demotion ledger are not — compliance records inconsistent.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
