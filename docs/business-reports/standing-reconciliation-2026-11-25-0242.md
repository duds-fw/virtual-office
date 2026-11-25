# Standing settlement reconciliation — 2026-11-25 02:42 UTC

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795574529863). All amounts IDR. Differences near 1e-9 are floating-point, not breaks.

## NAV bridge
- Capital: 1,000,000.0000000000
- Realised P&L: -63,738.22499143033
- Fees paid: -6,919.480564493683
- Unrealised P&L: -1,198.0441910540907 (AAPL -2,236.6109531304432; GLD +1,038.5667620763525)
- Derived NAV: 928,144.2502530219
- Stated account.nav: 928,144.2502530223
- Difference: -4.0e-10 (floating-point)

## Cash bridge from fills
- Sell proceeds (13 fills): +1,700,035.5227603776
- Buy cost (15 fills): -1,759,704.7594864645
- Fees: -6,919.480564493683
- Derived cash: 933,411.2827094194
- Stated account.cash: 933,411.2827094197
- Difference: -3.0e-10 (floating-point)

## Gross and net vs positions
- Derived gross = |AAPL 138,610.76855482318| + |GLD 143,877.80101122064| = 282,488.56956604382
- Stated gross: 282,488.5695660438; difference +2.0e-11 (floating-point)
- Derived net = AAPL buy 138,610.76855482318 - GLD sell 143,877.80101122064 = -5,267.03245639746
- Stated net: -5,267.032456397457; difference +3.0e-12 (floating-point)

## Counts
- account.openPositions: 2; positions array: 2 (AAPL buy, GLD sell) — match.
- Orders: 28, all status filled. Fills: 28. 1:1 orderId mapping, no orphans, duplicates or unfilled orders — match.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` beside `priceIdr` values; capital, account, positions and orders are IDR-denominated. Labelling defect only: reconciliation used `priceIdr` directly, so no numeric impact.

Verdict: RECONCILED — NAV, cash, gross, net and all counts agree within 1e-9; only the fill currency label is wrong.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
