# Standing reconciliation — 2026-11-27 13:02

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-27, `generatedAt` 1795755730035). Simulated book — no real money.

## Snapshot figures (verbatim, IDR)

- Cash: 933411.2827094197
- NAV: 933129.0555989336
- Gross exposure: 285331.19010131055
- Open positions: 2

## Cash, position and order check

Positions: AAPL buy 0.02179093985297899 units, `valueIdr` 142524.4814954122; GLD sell 0.023709775007278763 units, `valueIdr` 142806.70860589834. Those two values account for the stated gross 285331.19010131055; their difference is the stated net -282.22711048612837; cash 933411.2827094197 plus that net gives the stated NAV 933129.0555989336. Every recorded order has status `filled` and a matching fill entry, so no unsettled order claims cash.

**Verdict: clear — no cash or position mismatch.**

## Reconciliation verdict recorded in the snapshot

None. The snapshot contains no cash-reconciliation or settlement verdict field and no reconciliation timestamp. Strategy validation entries carry their own `result` and `at` timestamps; they are not a cash reconciliation.

## Recorded P&L and fees

- Realised P&L (`realizedPnl`): -63738.22499143033
- Fees paid (`feesPaid`): 6919.480564493683

This is a simulated book with no real money. All figures above are taken from the snapshot.
