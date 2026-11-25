# Standing settlement reconciliation — 2026-11-25 11:22

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795605729891. All amounts IDR unless noted. Independent arithmetic from snapshot fields only.

## NAV bridge

- Capital: 1,000,000.000000
- Realised P&L: -63,738.224991 (independent fill recomputation below)
- Fees paid: -6,919.480564
- Unrealised P&L: +4,053.890964 = AAPL -201.200542 + GLD +4,255.091506
- Computed NAV: 933,396.185408333; stated `account.nav`: 933,396.1854083331
- Difference (computed − stated): -3.8e-13 — floating-point residual, not a break.

## Cash bridge from fills

- 13 sells: proceeds 1,700,035.522760378
- 15 buys: cost 1,759,704.759486465
- Fees: 6,919.480564
- Capital + proceeds − cost − fees = 933,411.282709419
- Stated `account.cash`: 933,411.2827094197; difference: -4.0e-10 — floating-point residual.
- Cross-check: capital + realised − fees + open-trade net proceeds (144,916.367774 short GLD − 140,847.379508 long AAPL = 4,068.988265) = 933,411.282709419.

## Realised P&L recomputed from fills (round-trip match)

- AAPL +6,081.285615; GLD -4,262.267350; XOM -22,252.024415
- XLE -18,593.741998; NVDA -22,760.516480; IWM -1,950.960363
- Sum -63,738.224991430; stated -63,738.224991430; difference -4e-11 — floating-point residual.

## Gross, net, counts

- Positions: AAPL buy 140,646.178966; GLD sell (short) 140,661.276267.
- Gross = 140,646.178966 + 140,661.276267 = 281,307.455233655; stated 281,307.455233655; diff -3.6e-11.
- Net = long − short = -15.097301087; stated -15.097301087; diff -1.3e-14.
- Cash + net = 933,396.185408333 = NAV; gross / NAV = 0.301380549 = stated leverage.
- Stated `openPositions` 2 = positions array length 2 (AAPL, GLD).
- Fills 28 = orders 28; 1:1 by `orderId`, all orders `filled`.

## Non-numeric defect

- All 28 fills carry `"currency": "USD"` beside IDR `priceIdr`, while capital, NAV and account totals are IDR. Labelling defect only; no effect on arithmetic.

VERDICT: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
