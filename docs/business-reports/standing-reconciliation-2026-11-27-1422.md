# Standing reconciliation — 2026-11-27 14:22

Source: `/home/stocks/state/business-snapshot.json` (date `2026-11-27`, `generatedAt` `1795760530041`). This is a simulated book with no real money.

## Account figures (verbatim)

- Cash: `933411.2827094197` IDR
- NAV: `933129.0555989336` IDR
- Gross exposure: `285331.19010131055` IDR
- Open positions: `2`

## Cash / position / order check

- Positions counted: 2 — AAPL `valueIdr` `142524.4814954122`, GLD `valueIdr` `142806.70860589834`; their sum equals the recorded gross exposure to float rounding.
- Orders counted by entry: **28**. Fills counted by entry: **28**. All 28 orders carry status `filled`; every fill maps 1:1 to an order ID with matching units and price. No pending orders reserve cash.
- Cash exceeds NAV by exactly the magnitude of the recorded `net` (`-282.22711048612837`); no unexplained cash gap.
- Verdict: clear — no cash or position mismatch.

## Reconciliation verdict

None exists in the snapshot: there is no reconciliation or settlement verdict field, and no timestamp for one.

## P&L and fees (as recorded)

- `realizedPnl`: `-63738.22499143033` IDR
- `feesPaid`: `6919.480564493683` IDR
