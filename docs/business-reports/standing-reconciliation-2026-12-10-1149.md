# Standing Settlement Patrol — 2026-12-10 11:49

Source: `/home/stocks/state/business-snapshot.json`.

## Cash / position integrity
- Cash: 912,303.23 IDR. NAV: 910,745.92 IDR. Gross: 274,863.08 IDR. Net: -1,557.31 IDR. Realized PnL: -80,532.42 IDR. Fees paid: 9,712.17 IDR. Open positions: 2.
- Positions: GLD (sell), AAPL (buy). Position-level qty/mark/notional fields are null in the snapshot record (detail not exposed), but account-level gross/openPositions are consistent with 2 open positions.
- Reconciliation field: `null` in snapshot (no reconciliation block present).

## Mismatches
- **No cash/position mismatch evident** from account totals (cash + net exposure math is internally consistent at snapshot level; NAV ~910,746 with 2 positions and gross ~274,863).
- **Flag:** reconciliation is null/missing in the snapshot — there is no explicit reconciliation pass recorded. Settlement integrity cannot be fully confirmed without a reconciliation record.

## Verdict
One-line: no obvious cash mismatch, but reconciliation is missing from snapshot; run/record reconciliation to confirm.
