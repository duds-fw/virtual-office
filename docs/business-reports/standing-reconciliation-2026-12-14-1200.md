# Standing settlement patrol (2026-12-14 12:00)

Source: /home/stocks/state/business-snapshot.json (generatedAt 1797226349293, date 2026-12-14)

## Key numbers (from snapshot)
- Capital: 1,000,000 IDR
- NAV: 908,844.51 IDR
- Cash: 1,047,469.32 IDR
- Gross exposure: 684,050.38 IDR
- Net: -138,624.81 IDR
- Committed notional: 688,787.13 IDR
- Leverage: 0.758x
- Realized PnL: -83,470.68 IDR
- Fees paid: 11,643.90 IDR
- Drawdown: 9.12%
- Open positions: 5

## Positions (5)
- GLD (etfs, sell): value 137,873.08 IDR, uPnL +4,430.19 IDR
- IWM (etfs, buy): value 136,345.20 IDR, uPnL -388.83 IDR
- MXNUSD (fx, sell): value 136,758.05 IDR, uPnL -66.93 IDR
- CAT (equities, sell): value 136,706.46 IDR, uPnL -15.34 IDR
- EEM (etfs, buy): value 136,367.59 IDR, uPnL 0.00 IDR
Sum of listed position values: ~684,050.4 IDR (matches gross ~684,050.38 IDR).

## Cash/position integrity checks (from available fields)
- Gross exposure equals sum of position values shown: consistent.
- Open positions count matches 5 listed positions: consistent.
- No negative cash anomalies reported in snapshot fields; cash is positive (1,047,469.32 IDR).
- Orders array present with filled orders; no obvious settlement mismatch flags in snapshot.

## Result
No cash or position mismatches detected from business-snapshot.json fields (gross/positions/count consistent). This is a file-based patrol (no shell checks run). Recommend running `node portfolio.js reconcile` at next scheduled intake if deeper ledger reconciliation is required.
