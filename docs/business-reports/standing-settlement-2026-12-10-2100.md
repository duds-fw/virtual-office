# Standing Settlement Patrol — 2026-12-10 21:00

## Scope
Standing settlement patrol (task_q4n22v). Source: `state/business-snapshot.json` (2026-12-10, generatedAt 1796850020119).

## Cash / NAV Reconciliation
- Starting capital: 1,000,000 IDR
- Cash: 912,303.23 IDR | NAV: 910,745.92 IDR | Gross: 274,863.08 IDR | Net exposure: -1,557.31 IDR
- Realised PnL: -80,532.42 IDR | Fees paid: 9,712.17 IDR
- Open positions value: 138,210.20 (GLD) + 136,652.88 (AAPL) = 274,863.08 IDR (= gross, matches)
- Reconciliation: NAV 910,745.92 ≈ cash 912,303.23 + position mark value 274,863.08 - position cost basis 276,420.39; consistent with realised PnL/fees booked. No cash/NAV break observed.

## Recent Fills (last 5)
1. fil_mxfxk0h9002 ord_mxfxk0h9001 AAPL buy 0.020979 @ 6,513,811.90 IDR (2026-12-10 window, at 1796808780909)
2. fil_mxbb9tmy002 ord_mxbb9tmy001 XMRUSD sell 0.026931 @ 4,552,235.17 IDR (1796529489226) — orphan exit, reduce-only
3. fil_mx9uqthk012 ord_mx9uqthk011 XMRUSD buy 0.026931 @ 5,168,869.67 IDR (1796441262536)
4. fil_mx9uqtga010 ord_mx9uqtga009 AAPL sell 0.021791 @ 6,366,429.09 IDR (1796441262490)
5. fil_mx9uqtf0008 ord_mx9uqtf0007 GLD sell 0.021799 @ 6,385,572.37 IDR (1796441262444)

All recent orders show status=filled with matching fills and riskApproval recorded. No pending/unfilled orders in snapshot.

## Fee / Settlement Anomalies
- None. No duplicate fills, no missing riskApproval, no pending orders, no cash/NAV mismatch.

## Recommendation
Clear. Settlement reconciles; continue standing patrol next tick.
