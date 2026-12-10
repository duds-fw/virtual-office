# Standing Settlement / Reconciliation Patrol — 2026-12-10 04:09 UTC

Source: `/home/stocks/state/business-snapshot.json` (2026-12-10)

## Cash & NAV reconciliation
- NAV: 905,990.95 IDR
- Cash: 1,042,013.52 IDR
- Gross exposure: 136,022.57 IDR (short position value)
- Net: -136,022.57 IDR
- Committed notional: 136,022.57 IDR
- Leverage: 0.1501x
- Realised PnL: -83,470.68 IDR | Fees paid: 10,538.37 IDR

## Consistency checks
- Open positions: 1 (GLD short, 0.02098775 units @ 6,481,046.25 IDR, value 136,022.57 IDR) — matches gross/committed notional.
- Cash + position net accounting consistent with reported NAV (cash 1,042,014 - short exposure 136,023 = 905,991 ≈ NAV). No break observed.
- No pending settlements or stuck fills indicated; last 3 orders filled.

## Issues
- None. No cash/NAV break, no orphan exposure.

Verdict: **CLEAR.** Book reconciles (cash/position/NAV consistent).
