# Standing reconciliation — 2026-11-27 14:42 tick

Source: `/home/stocks/state/business-snapshot.json`, `date` 2026-11-27, `generatedAt` 1795761730033 (epoch ms). This is a simulated book with no real money; figures are IDR.

## Figures verbatim from the snapshot

- Cash: 933411.2827094197
- NAV: 933129.0555989336
- Gross exposure: 285331.19010131055
- Open positions: 2
- Realised P&L: -63738.22499143033
- Fees paid: 6919.480564493683

## Cash / position / order check

Clear — no cash or position mismatch. Cash 933411.2827094197 plus net -282.22711048612837 equals NAV 933129.0555989336 exactly as recorded. Position values 142524.4814954122 (AAPL buy) and 142806.70860589834 (GLD sell) sum to 285331.19010131054, matching recorded gross 285331.19010131055 to floating-point precision; their signed sum -282.227110486136 matches recorded net -282.22711048612837 to floating-point precision. Two position entries match `openPositions: 2`. Entries counted directly: 28 orders, all `status: filled`, and 28 fills, each with a distinct `orderId` matching one order. No order is pending, so none can tie up cash.

## Reconciliation verdict in the snapshot

None exists. The file carries no reconciliation or settlement verdict and no verdict timestamp. Strategy validation records present in it are not cash reconciliation verdicts.

## Limit of this check

Per-fill cash movements are not recorded in this file, so cash is verified through cash + net = NAV and the position cross-check above, not against an independent cash ledger.
