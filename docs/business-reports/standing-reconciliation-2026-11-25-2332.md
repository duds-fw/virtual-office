# Standing reconciliation — 2026-11-25 23:32

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795563129789. All amounts IDR.

## NAV bridge
- Capital: 1,000,000.000000000
- Realised P&L: -63,738.224991430
- Fees paid: -6,919.480564494
- Unrealised P&L: -1,198.044191054 (AAPL -2,236.610953130; GLD +1,038.566762076)
- Computed NAV = capital + realised - fees + unrealised: 928,144.250253022
- Stated `account.nav`: 928,144.250253022
- Difference (computed - stated): -4.0e-10
- Cross-check `cash + net`: 933,411.282709420 + (-5,267.032456397) = 928,144.250253022; diff vs nav -6e-11

## Cash bridge from fills
- Fill notional = units x priceIdr. Sells (13 fills): +1,700,035.522760377
- Buys (15 fills): -1,759,704.759486464
- Net fill proceeds: -59,669.236726087
- Fees: -6,919.480564494
- Computed cash = capital + net proceeds - fees: 933,411.282709419
- Stated `account.cash`: 933,411.282709420
- Difference: -4e-10
- Fee cross-check: (sells + buys) x 0.002 = 6,919.480564494; vs stated diff ~1e-12
- Realised cross-check: net proceeds - unrealised + net = -63,738.224991430; vs stated diff -5e-11

## Gross / net / positions
- AAPL long: 138,610.768554823; GLD short: 143,877.801011221
- Gross computed: 282,488.569566044; stated 282,488.569566044; diff 2e-11
- Net computed (long - short): -5,267.032456397; stated -5,267.032456397; diff -3e-12
- Leverage gross/nav: 0.304358476; stated 0.304358476
- Position count: `openPositions` 2 vs positions array 2 (AAPL, GLD); diff 0

## Fills vs orders
- Orders: 28, all status `filled`; fills: 28; diff 0
- All 28 fill `orderId` values map 1:1 to order ids; side matches on every pair
- Sells/buys: 13/15 in both sets

## Non-numeric defect
- Every fill carries `currency: "USD"` beside a numeric `priceIdr` (IDR) and IDR-denominated order notional: the label contradicts the unit. Arithmetic above uses `priceIdr` as IDR; no numeric impact.

All differences are <=4e-10: floating-point noise, not breaks.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
