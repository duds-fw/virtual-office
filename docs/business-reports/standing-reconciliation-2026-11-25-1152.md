# Standing reconciliation — 2026-11-25 11:52

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795607529910. All amounts IDR; simulated book. Recomputed independently from snapshot fields only.

## NAV bridge (IDR)

- Capital: 1,000,000
- Realised P&L: -63,738.22499143033
- Fees paid: -6,919.480564493683
- Unrealised: AAPL -201.20054166931698 + GLD 4,255.091505926049 = 4,053.890964256732
- Computed NAV: 1,000,000 - 63,738.22499143033 - 6,919.480564493683 + 4,053.890964256732 = 933,396.185408332719
- Stated `account.nav`: 933,396.1854083331
- Difference (computed - stated): -3.81e-10 — floating-point noise, not a break.

## Cash bridge from fills (IDR)

Fills carry `units` and `priceIdr`, no notional field; product equals stored `orderId` notional (spot check: 0.000861778935 × 5,883,337.14 = 5,070.1360149651 vs 5,070.136014965214).

- Sell proceeds, 13 fills: 1,700,035.522760377514
- Buy cost, 15 fills: 1,759,704.7594864645295
- Net fill flow: -59,669.2367260870155
- Capital + flow - fees: 933,411.2827094193015
- Stated `account.cash`: 933,411.2827094197
- Difference: -3.99e-10 — floating-point noise.

## Gross, net and counts

- AAPL 140,646.17896628432 + GLD 140,661.27626737094 = gross 281,307.45523365526; stated 281,307.4552336553; diff -4e-14.
- Net (buy minus sell value): 140,646.17896628432 - 140,661.27626737094 = -15.09730108661462; stated -15.097301086614607; diff -1.3e-14.
- Cash + net = 933,396.185408333085 vs stated NAV 933,396.1854083331; diff -1.5e-11.
- Realised + unrealised = -59,684.334027173598; (sell - buy) + net = -59,684.33402717363; diff -3.2e-11.
- Positions array 2 = `account.openPositions` 2.
- Fills 28 = orders 28; every order `filled`; each fill `orderId` maps 1:1 to an order; 13 sells, 15 buys.

## Labelling defect

- All 28 fills carry `"currency": "USD"` next to IDR-denominated `priceIdr`; capital and account are IDR. Non-numeric labelling defect only: notional is `units × priceIdr`, so no P&L or bridge impact.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
