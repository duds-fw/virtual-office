# Standing reconciliation — 2026-11-25 09:52

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795600329878. All money figures IDR. Independent recomputation from snapshot components, not copied aggregates.

## NAV bridge
- Capital: 1,000,000.000000000
- Realised P&L: −63,738.224991430
- Fees paid: −6,919.480564494
- Unrealised P&L: +4,053.890964257 (AAPL −201.200541669; GLD +4,255.091505926)
- Computed NAV: 933,396.1854083327
- Stated `account.nav`: 933,396.1854083331
- Difference: +3.5e-10 — floating-point, not a break.

## Cash bridge (from fills)
- Sell proceeds, 13 fills: +1,700,035.5227603775
- Buy cost, 15 fills: −1,759,704.7594864645
- Fees: −6,919.480564493683; capital: +1,000,000
- Computed cash: 933,411.2827094193
- Stated `account.cash`: 933,411.2827094197
- Difference: +4e-10 — floating-point. Fill `units × priceIdr` reproduces each matching order's `notionalIdr` (e.g. first sell 5,070.136014965214).

## Gross, net and positions
- AAPL buy: 0.02179093985297899 × 6,454,342.03 = 140,646.17896628432; unrealised −201.20054166931698.
- GLD sell: 0.023709775007278763 × 5,932,628.05 = 140,661.27626737094; unrealised +4,255.091505926049.
- Σ `valueIdr`: 281,307.45523365526 vs `account.gross` 281,307.4552336553 → diff 5.8e-11.
- Long − short: −15.09730108662 vs `account.net` −15.097301086614607 → diff 5.4e-12; also `nav − cash` equals stated net exactly.
- `gross / nav` = 0.30138054947 vs stated leverage 0.30138054947223897.
- `(capital − nav) / capital` = 0.0666038145916669 vs stated drawdownPct 0.06660381459166692.

## Counts and integrity
- `positions.length` = 2 = `account.openPositions` = 2.
- `fills.length` = 28 = `orders.length` = 28; 13 sells, 15 buys; every order status `filled`.
- Every `fill.orderId` resolves to an order; units, side and `priceIdr` match that order.
- All differences above ≤1e-9 are IEEE-754 rounding noise, not reconciliation breaks.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` while their prices are `priceIdr` and matched notionals are `notionalIdr` (IDR). Mislabel only: no numeric effect on any bridge above.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
