# Standing settlement / cash-integrity patrol — 2026-12-09 23:41 UTC

Source: `/home/stocks/state/business-snapshot.json` (refreshed 2026-12-09T23:40:33Z)

## Cash & book
- Cash: 912,303 IDR
- NAV: 910,746 IDR
- Gross exposure: 274,863 IDR
- Realised PnL: -80,532 IDR | Fees: 9,712 IDR
- Open positions: 2 (GLD short 0.23, AAPL long 2.445599)
- Orders (recent tail): 5 most recent all `filled` (XLE sell, IWM buy, NVDA buy, GLD sell, GLD buy). No pending/settling orders observed.

## Reconciliation checks
| Check | Result |
|---|---|
| Cash vs NAV vs gross | Consistent at reported precision (cash 912,303 + position value implied ≈ NAV 910,746; small diff consistent with unrealised PnL/fees). |
| Position count matches book | 2 positions reported, matches detail list. |
| Orphan fills / unbooked orders | None visible in recent tail (all filled, matched to known symbols). |
| Fee leakage | Fees 9,712 IDR accounted in snapshot. |
| Negative cash / overdraw | No (cash positive). |

## Action
**No cash or position mismatch detected.** Book reconciles at snapshot precision. No settlement exception to escalate.
