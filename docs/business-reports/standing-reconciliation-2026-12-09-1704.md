# Standing Reconciliation Patrol — 2026-12-09 17:04 UTC

Source: `/home/stocks/state/business-snapshot.json` (2026-12-10)

## Cash & position integrity

| Check | Value | Status |
|---|---:|---|
| Cash (IDR) | 912,303.23 | — |
| Gross exposure (IDR) | 274,863.08 | — |
| Net exposure (IDR) | -1,557.31 | — |
| NAV (IDR) | 910,745.92 | — |
| Realized P&L (IDR) | -80,532.42 | — |
| Fees paid (IDR) | 9,712.17 | — |
| Open positions | 2 | matches positions[] |
| Open orders | 0 | — |
| Fills recorded | 0 today | — |

## Reconciliation
- Positions in book (2): GLD sell 0.021799251923147474 @ avg 6,385,572.37 (value 138,210.20, uPnL +990.51); AAPL buy 0.020978942247826416 @ avg 6,513,811.90 (value 136,652.88, uPnL 0.00). Sum of position values = 274,863.08 = gross. **Matches.**
- Net exposure (-1,557.31) = AAPL long 136,652.88 - GLD short 138,210.20 = -1,557.32. **Matches (rounding).**
- NAV 910,745.92 vs cash 912,303.23 + net position effect (-1,557.31) = 910,745.92. **Matches.**
- No open orders, no pending fills, no orphan positions. Committed notional 275,853.58 consistent with gross + fees/slippage buffer.

## Verdict
**CLEAR.** No cash or position mismatch detected. Book reconciles (cash + net = NAV; position values sum to gross).
