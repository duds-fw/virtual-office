# Standing settlement / cash-integrity patrol — 2026-11-27 11:33

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-11-27, `generatedAt` 1795750330015), capital currency IDR.

## Account figures (verbatim)

- cash: 933411.2827094197
- nav: 933129.8688008938
- gross: 284509.0441257006
- openPositions: 2

## Cash / position check

clear — no cash or position mismatch. AAPL `valueIdr` 142113.81510858733 plus GLD `valueIdr` 142395.22901711328 equals `gross` 284509.0441257006; the signed values 142113.81510858733 and -142395.22901711328 sum to `net` -281.41390852595214, and cash + net equals nav exactly. `openPositions` 2 matches the two position records. Every entry in `orders` has status `filled` and the `fills` array holds one matching fill per order; no open orders are present.

## Reconciliation verdict in the snapshot

No cash-reconciliation verdict, and no timestamp for one, is present in the snapshot. The file's only "verdict" occurrence is a strategy-validation note (`CL-mean_reversion-entry1-5-period10`, `at` 1795372630661), which is not a cash verdict. The snapshot's own timestamp is `generatedAt` 1795750330015.

## Realised P&L and fees (as recorded)

- realizedPnl: -63738.22499143033
- feesPaid: 6919.480564493683

This is a simulated book with no real money.
