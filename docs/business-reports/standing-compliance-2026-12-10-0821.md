# Standing Compliance Patrol — 2026-12-10-0821

Source: `/home/stocks/state/business-snapshot.json` (risk_state, orders, strategies).

## Orders / refusals
- Orders recorded: 30 total, all `filled`, all `source=desk`, each carrying `riskApproval` with measured nav/exposure. No rejected/blocked orders in the snapshot.
- Top-level `refusals`: [] (refusalCount 0). No trading limit breaches observed.
- Trades today: 0/20. Kill switch: **off**.

## Strategy promotion refusals (worth noting)
Seven candidate strategies had promotion **refused** at 2026-12-10 00:18 UTC on re-measurement (validation `refused` blocks), all for failing office promotion criteria:
- XLE-trend-fast10-slow20 — out-of-sample Sharpe -1.27 < 0.5.
- XOM-trend-fast10-slow30 — out-of-sample Sharpe 0.34 < 0.5.
- XOM-trend-fast15-slow20 — out-of-sample Sharpe -0.60 < 0.5.
- JPM-mean_reversion-entry1-5-period10 — Sharpe 0.52 < 1 and OOS Sharpe 0.48 < 0.5.
- CL-mean_reversion-entry1-period10 — 7 out-of-sample trades < 10.
- GLD-momentum-lookback30-threshold0-02 — out-of-sample Sharpe 0.41 < 0.5.
- XOM-trend-fast10-slow40 — 24 trades < 30.

Demotions recorded: XMRUSD-mean_reversion-entry2-period30 (desk-remeasurement, Sharpe 0.93 < 1) and GLD-momentum-lookback30-threshold0-02 (QA, OOS Sharpe 0.36 < 0.5). XMRUSD was subsequently re-promoted today; GLD-momentum-lookback30-threshold0-02 remains research.

## Risk posture (measured)
- NAV 910,745.92 IDR | cash 912,303.23 IDR. Drawdown 8.93% < 25%; gross 30.2% < 100%; leverage 0.30x < 2x; open positions 2 < 6. All within configured limits.

## Boundaries (confirmed)
- Live trading: **OFF**. Real capital: **OFF**. External publishing: **OFF**. Simulated/research only; not a licensed broker/adviser/fund manager.

**Summary:** No trading-order refusals or limit breaches; 7 strategy promotion refusals and 2 demotions recorded today (research-only, non-capital). All trading boundaries remain OFF. No escalation required.