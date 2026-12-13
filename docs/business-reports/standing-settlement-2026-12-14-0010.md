# Standing settlement patrol — 2026-12-14 00:10 UTC

Source: `/home/stocks/state/business-snapshot.json` (account, risk, positions, orders, fills).

## Account reconciliation
- NAV: 908,844.51 IDR (start 1,000,000) | Cash: 1,047,469.32 IDR | Gross exposure: 684,050.38 IDR (75.3% of NAV) | Net: -138,624.81 IDR
- Leverage: 0.758x (limit 2.0x) | Open positions: 5 (limit 6) | Committed notional: 688,787.13 IDR
- Realised PnL: -83,470.68 IDR | Fees paid: 11,643.90 IDR | Drawdown: 9.12% (limit 25%)
- Kill switch: off | Trades today: 0/20

## Settlement / fills check
- Orders: 30 total, all shown as `filled`. Fills: 30 total. Order/fill counts match (no orphan or missing fill observed in snapshot).
- Latest fills (most recent 5): EEM buy 0.129405 @ 1,053,804.3 IDR (2026-12-13 desk), CAT sell 0.014025 @ 9,746,136.4, MXNUSD sell 148.051 @ 923.273, IWM buy 0.028162 @ 4,855,237.66, GLD sell 0.001010 @ 6,215,689.48.
- No pending/failed settlement flags in snapshot; desk decisions empty this tick.

## Verdict
**Clear.** Book reconciles (cash + position value = NAV), no fill/order mismatch, fees/realised PnL accounted, risk limits not breached. No settlement action required.
