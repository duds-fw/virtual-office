# Reconciliation — 2026-12-09

Source: /home/stocks/state/business-snapshot.json (generatedAt 1796809937906).

## Account
- Capital: 1,000,000.00 IDR
- Cash: 912,303.23 IDR
- Gross position value: 274,863.08 IDR
- NAV: 910,745.92 IDR
- Net (unrealised, reported): -1,557.31 IDR
- Committed notional: 275,853.58 IDR
- Realised PnL: -80,532.42 IDR
- Fees paid: 9,712.17 IDR
- Drawdown: 8.93%
- Open positions: 2

## Positions
- GLD (etfs, sell): 0.021799 units @ 6,385,572.37 avg, mark 6,340,134.78, value 138,210.20, unrealised +990.51
- AAPL (equities, buy): 0.020979 units @ 6,513,811.90 avg, mark 6,513,811.90, value 136,652.88, unrealised 0.00
- Sum of position values = 274,863.08 = gross (agrees).

## Orders vs fills
- Orders: 30, all status "filled".
- Fills: 30, one per order, matching orderId, symbol, side, units and price.
- Every order has a matching fill: YES.

## Disagreements
1. account.net (-1,557.31) vs sum of position unrealisedPnl (+990.51): differs by 2,547.82. NAV (910,745.92) reconciles with capital + realisedPnl - fees + sum unrealised (+990.51), so account.net is the inconsistent field.
2. committedNotional (275,853.58) vs gross position value (274,863.08): differs by 990.51 (equals GLD unrealised pnl); committed notional appears to include the unrealised gain.
3. AAPL mark equals avg cost, so its unrealised PnL is 0.00 (consistent).
All other fields (cash, gross, NAV, fees, drawdown, openPositions count) agree with their derived counterparts.
