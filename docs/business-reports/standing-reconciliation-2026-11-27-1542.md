# Standing settlement / cash-integrity patrol — 2026-11-27 15:42

Source: `state/business-snapshot.json` (`date` 2026-11-27, `generatedAt` 1795765329997). Simulated book — no real money.

## Figures as recorded
- Cash: 933411.2827094197 IDR
- NAV: 933129.0555989336 IDR
- Gross exposure: 285331.19010131055 IDR
- Open positions: 2

## Cash against positions and orders
Counted array entries, not summary fields: `orders` = **28** entries (all status `filled`); `fills` = **28** entries, each carrying an `orderId` that matches an order. The two position entries (AAPL buy 142524.4814954122, GLD sell 142806.70860589834) sum to the recorded gross. Cash 933411.2827094197 plus recorded net -282.22711048612837 equals NAV 933129.0555989336.

Clear — no cash or position mismatch.

## Reconciliation verdict
No cash or settlement reconciliation verdict, and no verdict timestamp, exists in the snapshot. The only `verdict` text is a strategy-validation note (`validation.at` 1795372630661), unrelated to cash. Snapshot generation timestamp: 1795765329997.

## P&L and fees as recorded
- Realised P&L: -63738.22499143033 IDR
- Fees paid: 6919.480564493683 IDR

Unverified: the snapshot contains no independent cash ledger or settlement confirmation, so cash is checked against its own accounting identity only, not an external record.
