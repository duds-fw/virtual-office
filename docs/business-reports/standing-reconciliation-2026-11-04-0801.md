# Standing Settlement Reconciliation — 2026-11-04 08:01

Date 2026-11-04 | Snapshot generatedAt 1793750468329.

## Account
- Cash: 693,162.61 IDR
- NAV: 981,640.95 IDR
- Gross exposure: 583,150.45 IDR
- Net exposure: 288,478.34 IDR
- Leverage: 0.5941 | Open positions: 4
- Realized PnL: -2,374.02 IDR | Fees paid: 1,799.42 IDR
- Drawdown: 1.84% | Kill switch: off

## Positions (4)
- XLE (etfs) buy 0.118043 @1,219,646 =143,970.72 (uPnL -6,029.28)
- XOM (equities) buy 0.044141 @3,258,495.12 =143,832.73 (uPnL -6,167.27)
- NVDA (equities) buy 0.040390 @3,664,560.16 =148,010.94 (uPnL -1,989.06)
- GLD (etfs) sell 0.022464 @6,558,884.40 =147,336.06 (uPnL 0)

## Orders / Fills
- 6 orders total, all filled; 6 fills recorded, each matching an order by id/symbol/side/units.
- GLD: buy 0.023232 (reduceOnly close) then sell 0.022464 (open short) → current short 0.022464. NVDA/XOM/XLE lots match position units.

## Reconciliation
- Cash + net positions = 693,162.61 + 288,478.34 = 981,640.95 = NAV. PASS.
- Gross = sum position values = 583,150.45. PASS.
- openPositions (4) = positions array length. PASS.
- Leverage 0.5941 = gross/NAV. PASS.
- Realized PnL -2,374.02 matches GLD round-trip (sell 0.023232 @6,456,695.44 vs buy @6,558,884.40). PASS.

No cash or position mismatch detected.

Status: RECONCILED — no mismatches detected.
" 