# Standing Reconciliation — 2026-11-03 19:11

Snapshot: /home/stocks/state/business-snapshot.json (generatedAt 1793704268179)

Inputs
- NAV: 981,640.95 IDR
- Cash: 693,162.61 IDR
- Gross exposure: 583,150.45 IDR | Net exposure: 288,478.34 IDR
- Open positions: 4 (XLE, XOM, NVDA long; GLD short)

Position basis
- Sum position value = 143,970.72 + 143,832.73 + 148,010.94 + 147,336.06 = 583,150.45 = gross (match)
- Net exposure = 435,814.39 long - 147,336.06 short = 288,478.34 = account.net (match)

Accounting identity
- cash + net exposure = 693,162.61 + 288,478.34 = 981,640.95 = NAV (match, sub-cent rounding)

Cash flow check (filled orders)
- Buys: 150,000 x3 + 152,374.02 GLD cover = 602,374.02
- Sells: 150,000 + 147,336.06 = 297,336.06
- Net out 305,037.97 from 1,000,000 capital less fees 1,799.42
  = 693,162.61 = cash (match)

Realized PnL
- GLD round-trip loss 2,374.02 = account.realizedPnl (match)
- feesPaid 1,799.42 consistent with spread consolidation

Verdict
No cash/position mismatch found. NAV, cash, exposure and filled-order
cash flows reconcile exactly within floating-point rounding.