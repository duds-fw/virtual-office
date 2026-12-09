# Standing Positions — 2026-12-09 21:22

Snapshot: `/home/stocks/state/business-snapshot.json` (generated 1796822538529). NAV 910,745.92 IDR, cash 912,303.23, drawdown 8.93%, leverage 0.303, 2 open positions.

## Open positions

| Symbol | Market | Side | Units | Avg price IDR | Mark IDR | Value IDR | Unrealised PnL IDR |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.021799 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | +990.51 |
| AAPL | equities | buy (long) | 0.020979 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 0.00 |

## Close recommendations

- **GLD short** — hold. Backing strategy `GLD-momentum-lookback30-threshold0` is `promoted` (re-measured on 311 bars; in-sample Sharpe 1.24, OOS Sharpe 0.70, 101 trades, drawdown 13.9%). Mark is below entry; position is +990.51 IDR unrealised. Desk decision for this strategy: skipped, "already at target". No close.
- **AAPL long** — hold. Backing strategy `AAPL-trend-fast10-slow20` is `promoted` (Sharpe 1.07, OOS Sharpe 1.39, 42 trades, drawdown 12.4%). Position flat at entry (unrealised 0). Desk decision: skipped, "already at target". No close.

## Net

Nothing has changed — no orphan exits required, no strategy demotions affecting open positions, no risk-limit breach (drawdown 8.93% < 25% ceiling, leverage 0.30 < 2.0, 2 of 6 max positions). Both open positions remain aligned with promoted strategies. No closes recommended.
