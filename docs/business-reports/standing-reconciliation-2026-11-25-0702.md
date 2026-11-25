# Standing reconciliation — 2026-11-25 07:02

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795590129860. All amounts IDR. Patrol computed from snapshot fields only; no state read or written beyond the source file.

## NAV bridge
- Capital: +1,000,000.000000000
- Realised P&L: −63,738.224991430
- Fees paid: −6,919.480564494
- Unrealised P&L: +4,053.890964257 (AAPL −201.200541669; GLD +4,255.091505926)
- Derived NAV: 933,396.185408333
- Stated `account.nav`: 933,396.1854083331
- Difference: ≈ −3.5e-10 → floating-point, not a break

## Cash bridge (from fills)
- Sell proceeds, 13 sells: +1,700,035.522760378
- Buy cost, 15 buys: −1,759,704.759486464
- Net fill flow: −59,669.236726087
- Capital + flow − fees: 933,411.282709419
- Stated `account.cash`: 933,411.2827094197
- Difference: ≈ −3e-10 → floating-point, not a break

## Gross / net vs positions
- AAPL long 140,646.178966284 + GLD short 140,661.276267371 = gross 281,307.455233655; stated `gross` 281,307.4552336553; diff ≈ −4e-11
- Signed net +140,646.178966284 − 140,661.276267371 = −15.097301086620; stated `net` −15.097301086614607; diff ≈ −5e-12
- `cash + net` = 933,396.185408333 = stated NAV; equity identity holds
- `leverage` = gross / NAV = 0.301380549; stated 0.30138054947223897 — consistent
- `openPositions` 2 = `positions.length` 2; diff 0

## Fills vs orders
- `orders.length` 28 = `fills.length` 28; every order `status: filled`; one fill per `orderId`, no orphan or duplicate fills
- Side split matches: 13 sells / 15 buys; AAPL unrealised also matches its entry fill mark (−201.20 at 6,463,575.25 → 6,454,342.03)

## Non-numeric defect
- All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` and IDR order notionals, NAV and cash. Labelling defect only: zero numeric impact on the bridges above, but a consumer reading `currency` would mis-denominate the book. Fix the producer's label; no book adjustment is warranted.

## Verdict
RECONCILED — all numeric bridges agree within ≈1e-9 (floating-point), counts agree, one currency-label defect noted.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
