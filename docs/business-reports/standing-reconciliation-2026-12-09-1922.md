# Standing settlement patrol — 2026-12-09 19:22

**Verdict: no cash or position mismatch found.** All identities reconcile to floating-point precision (residuals below 1e-9 IDR) against `/home/stocks/state/business-snapshot.json` (generatedAt 1796815337935; simulated capital 1,000,000 IDR). No state was modified.

## Checks

- **NAV = cash + net exposure.** Cash 912,303.230287328 + net −1,557.311632624711 = 910,745.9186547033 (reported NAV; residual 0).
- **Gross = sum of position values.** GLD 138,210.19529592918 + AAPL 136,652.88366330447 = 274,863.07895923365 (reported gross; residual 0).
- **Net = long − short.** AAPL +136,652.88366330447 − GLD 138,210.19529592918 = −1,557.31163262471 (reported net; residual 0).
- **Committed notional = Σ units × avg price.** GLD 139,200.70076711988 + AAPL 136,652.88366330447 = 275,853.58443042435 (reported 275,853.5844304244; residual ~5e-11).
- **Leverage = committedNotional / NAV.** 275,853.5844304244 / 910,745.9186547033 = 0.30288753293333226 (reported; residual 0).
- **Drawdown = (capital − NAV) / capital.** (1,000,000 − 910,745.9186547033) / 1,000,000 = 0.08925408134529669 (reported; residual 0).
- **Cash rebuild.** 1,000,000 − realizedPnL 80,532.4186206726 + (GLD short proceeds 139,200.70076711988 − AAPL cost 136,652.88366330447) − feesPaid 9,712.168195815466 = 912,303.2302873273 (reported cash 912,303.230287328; residual ~7e-10).
- **Unrealised PnL.** GLD short 0.021799251923147474 × (6,385,572.37 − 6,340,134.78) = 990.5054711906831 (reported); AAPL 0 (mark = avg).
- **Orders vs fills.** 30 orders with status `filled` = 30 fills; every fill orderId maps 1:1 to a filled order with matching symbol, side, units and priceIdr. No orphans.
- **Open position count.** openPositions 2 = 2 entries in positions[].

## Scope and limits

feesPaid has no per-fill breakdown in the snapshot, so it was an input to the identities rather than independently recomputed. Mark prices taken as given; no external price source consulted. Fills label `currency` as USD while `capital.currency` is IDR and all amounts are `*Idr` — a labelling inconsistency with no numeric effect on the checks above.

standing-reconciliation-2026-12-09-1922.md — CLEAR
