# Standing Reconciliation — 2026-12-09 18:52

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-09, generatedAt 1796813537871).

No cash or position mismatch.

## Checks

| # | Check | Numbers read from the file | Result |
|---|---|---|---|
| 1 | NAV = cash + net position value | nav 910,745.9186547033; cash 912,303.230287328; net -1,557.311632624711 | PASS (difference ~1e-13 IDR) |
| 2 | Orders vs fills | 30 orders (all `status: "filled"`), 30 fills | PASS, 0 unmatched either way |
| 3 | Capital identity | 1,000,000 + realizedPnl -80,532.4186206726 - feesPaid 9,712.168195815466 + unrealised 990.5054711906831 = 910,745.9186547026 vs nav 910,745.9186547033 | PASS |
| 4 | Cash movement vs orders | no cash ledger in the file | NOT RUN — no ledger entries exist |
| 5 | Position values and internal numbers | gross 274,863.07895923365 = sum of \|valueIdr\|; committedNotional 275,853.5844304244 = sum of open-position committed notionals; leverage 0.30288753293333226 = committedNotional/nav; drawdownPct 0.08925408134529669; openPositions 2 = positions count (2) | PASS |

## Detail

- NAV: cash 912,303.230287328 + net -1,557.311632624711 = 910,745.9186547033 = account.nav.
- Positions: GLD short 0.021799251923147474 units @ 6,340,134.78 IDR = 138,210.19529592918 IDR (unrealised +990.5054711906831); AAPL long 0.020978942247826416 units @ 6,513,811.9 IDR = 136,652.88366330447 IDR (unrealised 0). Both revalue to under 1e-6 IDR.
- AAPL retained orders net to +0.020978942247826416 units, matching its position exactly.
- GLD retained orders net to +0.000664332856940601 units against a position of -0.021799251923147474 units; the difference of 0.022463584780088075 units is an implied pre-window short outside the retained orders array.
- Every fill's `orderId` resolves to an order in the file; all 30 pairs agree on symbol, side, units and priceIdr, and each fill's `at` equals its order's `createdAt`.
- Risk: killSwitch false; tradesToday 1 of 20; leverage 0.3029 of 2.00; drawdown 8.93% of 25.00%.

## Caveats (not numeric mismatches)

1. The file contains no cash ledger; the cash-movement test (check 4) could not be run.
2. Every fill carries `"currency": "USD"` while prices are named `priceIdr` and the book is denominated in IDR (capital.currency "IDR").
3. The orders array is a truncated window (30 entries, roughly 34.3 days to 1.3 hours before generatedAt), so retained-order netting does not cover the full trade history; several flat symbols carry implied pre-window bases (XOM, NVDA, XLE, and the GLD residual above).
4. feesPaid (9,712.168195815466 IDR) is measured against all-time notional; the retained window's 3,943,053.0656240804 IDR notional is only a subset, so no fee-rate check is possible on this file.

Reconciliation clear.