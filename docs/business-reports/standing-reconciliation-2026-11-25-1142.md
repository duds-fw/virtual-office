# Standing Reconciliation — 2026-11-25 11:42 (task_yf2l6j)

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795606929861`. Simulated book; all amounts IDR.

## NAV bridge (capital + realised − fees + unrealised vs account.nav)
- Capital: 1,000,000.000000000
- Realised P&L: −63,738.224991430
- Fees paid: −6,919.480564494
- Unrealised P&L: +4,053.890964257 — AAPL −201.200541669; GLD +4,255.091505926 (sum of positions[])
- Computed NAV: 933,396.185408333
- Stated account.nav: 933,396.185408333
- Difference: ≈ +3.8e-10 — floating-point rounding, not a break.

## Cash bridge from fills (capital + sell proceeds − buy cost − fees vs account.cash)
- Starting capital: 1,000,000.000000000
- Sell proceeds (13 fills, units × priceIdr): +1,700,035.522760378
- Buy cost (15 fills, units × priceIdr): −1,759,704.759486465
- Net fill flow: −59,671.236726087
- Fees paid: −6,919.480564494
- Computed cash: 933,411.282709419
- Stated account.cash: 933,411.282709420
- Difference: ≈ +4.0e-10 — floating-point rounding, not a break.

## Gross / net vs positions
- AAPL buy valueIdr 140,646.178966284; GLD sell valueIdr 140,661.276267371.
- Gross = long + short = 281,307.455233655 vs stated 281,307.455233655; difference ≈ 4e-11 (rounding).
- Net = long − short = −15.097301087 vs stated −15.097301086614607; difference ≈ 5e-12 (rounding).
- Leverage gross/nav = 0.301380549 vs stated 0.30138054947223897; consistent.

## Position count and fills vs orders
- account.openPositions 2 vs positions[] length 2: match.
- orders[] 28 (all status "filled") vs fills[] 28: match; every fill.orderId maps 1:1 to an order with equal units and priceIdr; 13 sells / 15 buys.

## Defect (non-numeric)
- All 28 fills carry `"currency": "USD"` beside IDR `priceIdr`. Labelling defect only: bridges above use units × priceIdr, so no numeric effect.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
