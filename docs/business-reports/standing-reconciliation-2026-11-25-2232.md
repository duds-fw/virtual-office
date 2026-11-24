# Standing settlement reconciliation — 2026-11-25 22:32

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795559529857). Units: IDR.

## NAV bridge
- capital: 1,000,000.000000000
- realised P&L: -63,738.224991430
- fees paid: -6,919.480564494
- unrealised P&L: -1,198.044191054 (AAPL -2,236.610953130; GLD +1,038.566762076)
- computed NAV: 928,144.250253022
- stated `account.nav`: 928,144.2502530223
- difference: -4.0e-10 (floating point)

## Cash bridge from fills
- 13 sell fills, proceeds: 1,700,035.522760377
- 15 buy fills, cost: 1,759,704.759486465
- trade cash flow: -59,669.236726087
- fees paid: -6,919.480564494
- computed cash: 933,411.282709419
- stated `account.cash`: 933,411.2827094197
- difference: -3.8e-10 (floating point)

## Gross / net / positions
- AAPL value 138,610.768554823 + GLD value 143,877.801011221 = 282,488.569566044
- stated `account.gross`: 282,488.5695660438; difference 2e-11
- long AAPL 138,610.768554823 - short GLD 143,877.801011221 = -5,267.032456397
- stated `account.net`: -5,267.032456397457; difference <1e-14
- positions array: 2; stated `account.openPositions`: 2; difference 0
- cross-check: cash + net = 928,144.250253022 = NAV

## Fills vs orders
- orders: 28; fills: 28; all orders `status: filled`
- 28 distinct `orderId` values, one fill per order; 0 orphan fills, 0 unfilled orders
- each fill `units`/`priceIdr` equals its order; `units * priceIdr` equals order `notionalIdr` to float precision

## Non-numeric defect
- 28/28 fills carry `currency: "USD"` beside `priceIdr` prices; `capital.currency` is IDR and all notionals are IDR. Labelling defect only: no numeric effect on any bridge above.

## Verdict
RECONCILED — all numeric differences < 1e-9; one non-numeric currency-label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
