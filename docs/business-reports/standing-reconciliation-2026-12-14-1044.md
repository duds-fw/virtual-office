# Standing settlement patrol — reconciliation — 2026-12-14 10:44

**Task:** task_0ew9r5 (owner fin)  
**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-12-14).

## Account

| Measure | Value (IDR) |
|---|---|
| Net asset value | 908,844.51 |
| Cash | 1,047,469.32 |
| Open position value | 684,050.38 |
| Gross exposure | 684,050.38 |
| Net exposure | -138,624.81 |
| Leverage | 0.76x (limit 2.0x) |
| Realised P&L | -83,470.68 |
| Fees paid | 11,643.90 |
| Unrealised P&L | +3,959.09 (GLD +4,430.19 / IWM -388.83 / MXNUSD -66.93 / CAT -15.34 / EEM 0.00) |
| Open positions | 5 (GLD sell 0.0220, IWM buy 0.0282, MXNUSD sell 148.05, CAT sell 0.0140, EEM buy 0.1294) |
| Drawdown | 9.12% against the 1,000,000 peak (limit 25%) |

## Deterministic checks (`portfolio.js reconcile` logic, applied to snapshot)

All four checks returned `ok: true`:

1. NAV equals cash plus position value — implied 908,844.51 = NAV 908,844.51.
2. Cash matches the ledger — single cash figure in snapshot: 1,047,469.32.
3. All 5 positions are priced.
4. Drawdown measured against the peak — peak 1,000,000 ≥ NAV 908,844.51.

## Order-to-fill settlement

- 30 orders in the snapshot, 30 fills, 30 orders with status `filled`.
- Filled orders without a matching fill: 0.
- Unreconciled settlements: none.

## Findings

No cash or position mismatch. The book, the ledger and the fills agree to the cent; every filled order settled. No order, fill or cash figure was changed.