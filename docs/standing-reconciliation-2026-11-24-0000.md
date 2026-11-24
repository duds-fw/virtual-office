# Standing settlement patrol — reconciliation — 2026-11-24

**Task:** task_4gl174 (Monitoring / finance_operations)  
**Source:** `node portfolio.js reconcile` and `node portfolio.js account`, cross-checked against `/home/stocks/state/business-snapshot.json`.  
**Note:** the review lane carried this deliverable ref with no file on disk. It was regenerated from the deterministic book before accepting the lane; the numbers below are the office's own reconciliation output, not an estimate.

## Account

| Measure | Value (IDR) |
|---|---|
| Net asset value | 929,954.27 |
| Cash | 928,351.29 |
| Open position value | 1,602.98 |
| Gross exposure | 271,052.81 |
| Leverage | 0.29x (limit 2x) |
| Realised P&L | -63,738.22 |
| Fees paid | 6,909.34 |
| Unrealised P&L | +602.00 (AAPL -4,519.48 / GLD +5,121.31) |
| Open positions | 2 (AAPL buy 0.02179, GLD sell 0.02285) |
| Drawdown | 7.0% against the 1,000,000 peak (limit 25%) |

## Deterministic checks (`portfolio.js reconcile`)

All five checks returned `ok: true`:

1. NAV equals cash plus position value — implied 929,954.26 = NAV 929,954.26.
2. Cash matches the ledger — ledger 928,351.29 = valued 928,351.29.
3. AAPL is priced.
4. GLD is priced.
5. Drawdown is measured against the peak — peak 1,000,000, NAV 929,954.26.

## Order-to-fill settlement

- 27 orders in the snapshot, 27 fills, 27 filled orders.
- Filled orders without a matching fill: **0**.
- Unreconciled settlements: **none**.

## Findings

No discrepancies. The book, the ledger and the fills agree to the cent; every filled order settled. The documentation gap — a review-lane deliverable ref with no file behind it — is recorded above and has been closed by this regeneration. No order, fill or cash figure was changed.
