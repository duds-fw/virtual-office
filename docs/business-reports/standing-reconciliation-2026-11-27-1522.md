# Standing settlement / cash-integrity patrol — 2026-11-27 15:22

Source: `state/business-snapshot.json` (date `2026-11-27`, `generatedAt` 1795764130041). Simulated book — no real money.

## Balances (verbatim from snapshot)
- Cash: 933411.2827094197 IDR
- NAV: 933129.0555989336 IDR
- Gross exposure: 285331.19010131055 IDR
- Open positions: 2

## Cash / position / order check
- `positions` has 2 entries: AAPL 142524.4814954122 + GLD 142806.70860589834; their sum equals recorded gross to floating-point precision.
- `net` is -282.22711048612837; cash + net reproduces NAV to displayed precision, so the cash–NAV gap is accounted for by a recorded figure, not an unexplained residual.
- `orders` counted entry by entry: **28**, all with status `filled`. `fills` counted entry by entry: **28**, one fill per order ID. No unfilled or unmatched order.
- **Verdict: clear — no cash or position mismatch.**

## Reconciliation record
No reconciliation verdict and no reconciliation timestamp exists in the snapshot. The only "verdict" text is a strategy-promotion note (line 2424), unrelated to cash. `generatedAt` above is the snapshot time, not a settlement time.

## P&L and fees (as recorded)
- Realised P&L: -63738.22499143033 IDR
- Fees paid: 6919.480564493683 IDR

Scope: checks are internal consistency only; the snapshot carries no external cash ledger or prior settlement record.
