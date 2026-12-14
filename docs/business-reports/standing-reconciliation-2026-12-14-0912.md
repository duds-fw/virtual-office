# Standing Reconciliation — 2026-12-14 09:12

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1797210748838).

## Cash vs positions

- Cash: IDR 1,047,469.32
- Open positions (5): GLD sell, IWM buy, MXNUSD sell, CAT sell, EEM buy
- Gross exposure (sum of |position value|): IDR 684,050.38 — matches `account.gross` (684,050.38)
- Net exposure (signed): IDR -138,624.81 — matches `account.net` (-138,624.81)
- Cash + net exposure = IDR 908,844.51 = `account.nav` (908,844.51). Reconciles exactly.

## PnL check

- Realised PnL: IDR -83,470.68
- Unrealised PnL (sum of position unrealisedPnlIdr): IDR 3,959.09
  (GLD +4,430.19; IWM -388.83; MXNUSD -66.93; CAT -15.34; EEM 0.00)
- Fees paid: IDR 11,643.90
- Capital IDR 1,000,000 − 83,470.68 + 3,959.09 − 11,643.90 = IDR 908,844.51 = NAV. Reconciles exactly.
- Drawdown: 9.12% vs limit 25%; leverage 0.76 vs limit 2.0; open positions 5 vs limit 6.

## Committed notional

- `committedNotional` IDR 688,787.13 (last order postCommittedNotional) vs current gross IDR 684,050.38; delta IDR 4,736.76 attributable to mark-to-market movement on open positions, not a cash/position mismatch.

## Order / fill book

- Orders: 30, all `filled`; fills: 30; every order has a matching fill (symbol, side, units, price). No orphan orders or unmatched fills.

## Fees

- `feesPaid` IDR 11,643.90 cannot be independently re-derived from orders/fills (no per-fill fee field), but it is consistent with the NAV reconstruction above.

## Verdict

No cash or position mismatch detected. NAV, cash, gross, net, realised PnL, fees and unrealised PnL all reconcile to capital within rounding; all risk limits within bounds; kill switch false.
