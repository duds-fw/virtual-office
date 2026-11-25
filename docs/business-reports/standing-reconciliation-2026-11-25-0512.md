# Standing reconciliation — 2026-11-25 05:12 patrol

Source: `state/business-snapshot.json`, `generatedAt` 1795583529853. All amounts IDR.
Deltas near 1e-9 are floating-point rounding, not book breaks.

## NAV bridge
- Capital: 1,000,000.000000000000
- Realised P&L: −63,738.224991430330
- Fees paid: −6,919.480564493683
- Unrealised P&L (AAPL −201.20054166931698 + GLD 4,255.091505926049): +4,053.890964256732
- Computed NAV (capital + realised − fees + unrealised): 933,396.185408332719
- Stated `account.nav`: 933,396.185408333100
- Difference (computed − stated): −3.8e-10

## Cash bridge from fills
- Sell proceeds, 13 fills: 1,700,035.522760377514
- Buy cost, 15 fills: 1,759,704.759486464530
- Fill flow (sells − buys): −59,669.236726087016
- Fees paid: −6,919.480564493683
- Computed cash (capital + flow − fees): 933,411.282709419302
- Stated `account.cash`: 933,411.282709419700
- Difference (computed − stated): −4.0e-10

## Gross, net and positions
- AAPL long: value 140,646.17896628432, unrealised −201.20054166931698
- GLD short: value 140,661.27626737094, unrealised +4,255.091505926049
- Gross, sum of absolute values: 281,307.455233655260; stated 281,307.455233655300; delta −4e-11
- Net, signed sum (long − short): −15.097301086620; stated −15.097301086614607; delta −5e-12
- Cross-check net = NAV − cash: −15.097301086614607 (exact to stated precision)
- Leverage = gross / NAV: 0.30138054947; stated 0.30138054947223897
- Position count: `account.openPositions` 2 = `positions[]` length 2
- Fill/order count: `fills[]` 28 = `orders[]` 28; all orders `status: filled`; 1:1 on `orderId`

## Non-numeric defect
- Every fill carries `currency: "USD"` beside an IDR-denominated `priceIdr` (and order `notionalIdr`).
- Mislabelled currency is a metadata defect only; no reconciliation arithmetic uses that field.

VERDICT: RECONCILED — NAV, cash, gross, net, counts and fill/order mapping all tie within 1e-9; one labelling defect, no numeric break.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
