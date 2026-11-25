# Standing reconciliation — 2026-11-25 05:42

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795585329841. All amounts IDR. Independent arithmetic from snapshot fields only.

## NAV bridge
- Capital: 1,000,000.000000000
- Realised P&L: -63,738.224991430
- Fees paid: -6,919.480564494
- Unrealised P&L: AAPL -201.200541669 + GLD +4,255.091505926 = +4,053.890964257
- Computed NAV: 1,000,000 - 63,738.224991430 - 6,919.480564494 + 4,053.890964257 = 933,396.185408333
- Stated `account.nav`: 933,396.185408333
- Difference: ~4e-10 — floating-point, not a break.

## Cash bridge from fills
- Sell proceeds (13 sells): 1,700,035.522760378
- Buy cost (15 buys): 1,759,704.759486465
- Net trade flow: -59,669.236726087
- Fees: -6,919.480564494
- Computed cash: 1,000,000 - 59,669.236726087 - 6,919.480564494 = 933,411.282709419
- Stated `account.cash`: 933,411.282709420
- Difference: ~4e-10 — floating-point, not a break.

## Gross / net vs positions
- Position values: AAPL 140,646.178966284 + GLD 140,661.276267371 = 281,307.455233655
- Stated `gross`: 281,307.455233655; difference ~4e-11 (FP).
- Signed position sum: +140,646.178966284 - 140,661.276267371 = -15.097301087
- Stated `net`: -15.097301087; difference ~5e-12 (FP).
- `cash + net` = 933,396.185408333 = stated NAV.
- `gross / nav` = 0.301380549 = stated `leverage`.
- `1 - nav / capital` = 0.066603815 = stated `drawdownPct`.

## Counts
- `openPositions` 2 = positions array length 2 (AAPL buy, GLD sell).
- Orders 28, fills 28; all 28 `orderId` values matched 1:1; every order `status: filled`.
- 13 sells + 15 buys = 28 fills.

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside an IDR-denominated `priceIdr` and a matching IDR `notionalIdr` on the parent order (e.g. `fil_mwu2xtwj002`: priceIdr 5,883,337.14, order notionalIdr 5,070.136014965). The label contradicts the price unit. Labelling defect only; the arithmetic above is internally IDR-consistent, so it is not a numeric break.

## Verdict
RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
