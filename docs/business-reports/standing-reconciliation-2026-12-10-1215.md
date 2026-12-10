# Standing Settlement / Reconciliation Patrol — 2026-12-10 12:15

**Headline:** WATCH (cash integrity holds; realised loss and fee drag noted)

## Cash / NAV / Gross reconciliation (from business-snapshot.json)
- NAV: 905,990.95 IDR
- Cash: 1,042,013.52 IDR
- Gross exposure: 136,022.57 IDR
- Net exposure: -136,022.57 IDR (short)
- Committed notional: 136,022.57 IDR
- Leverage: 0.1501x
- Open positions: 1
- Drawdown: 9.40%

## Cash integrity check
- Accounting identity (spot short): cash (1,042,013.52) - gross short exposure (136,022.57) = 905,990.95 = NAV. **Matches.**
- No cash integrity anomaly observed.

## PnL / fees
- Realised PnL: -83,470.68 IDR
- Fees paid: 10,538.37 IDR
- Unrealised PnL (GLD short): 0 IDR (mark = avg 6,481,046.25)

## Orders
- Orders in snapshot: 30 (tail sampled earlier: all filled, risk-approved). No settlement-failure signal visible.

## Gaps
- No explicit settlement ledger / fails-to-deliver field in snapshot; reconciliation is based on account totals.

**Recommendation:** Clear on cash integrity. Watch cumulative realised loss (-83,471 IDR) and fee drag (10,538 IDR) vs 1,000,000 IDR starting capital.
