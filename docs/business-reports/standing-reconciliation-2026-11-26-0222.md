# Standing reconciliation — 2026-11-26 02:22

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795630929907. Amounts IDR.

## NAV bridge
- capital: 1,000,000.000000000
- realised P&L: -63,738.22499143033
- fees paid: -6,919.480564493683
- unrealised P&L: -201.20054166931698 (AAPL) + 4,255.091505926049 (GLD) = +4,053.890964256732
- derived NAV (capital + realised − fees + unrealised): 933,396.1854083327
- stated `account.nav`: 933,396.1854083331; difference (derived − stated) -3.5e-10 → floating-point, not a break.

## Cash bridge from fills
- sell proceeds (13 fills): +1,700,035.5227603775
- buy cost (15 fills): -1,759,704.7594864645
- fees paid: -6,919.480564493683
- derived cash (capital + proceeds − cost − fees): 933,411.2827094193
- stated `account.cash`: 933,411.2827094197; difference -4e-10 → floating-point, not a break.
- units × `priceIdr` per fill matches the paired `order.notionalIdr`; 28 fills map 1:1 to 28 orders.

## Gross / net vs positions
- gross from `positions[].valueIdr`: 140,646.17896628432 + 140,661.27626737094 = 281,307.45523365526
- stated `account.gross`: 281,307.4552336553; difference -4e-11 → floating-point.
- net from positions (AAPL long, GLD short): 140,646.17896628432 − 140,661.27626737094 = -15.097301086620
- stated `account.net`: -15.097301086614607; difference -5e-12 → floating-point.
- cross-checks: cash − nav = 15.0973010866 = −net; nav = cash + net; gross/nav = 0.30138054947 = stated leverage.

## Counts
- `account.openPositions` 2 vs `positions.length` 2 → difference 0.
- `fills.length` 28 vs `orders.length` 28; all orders status `filled`; 13 sells + 15 buys; every `fill.orderId` resolves to exactly one `order.id` → difference 0.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` (e.g. 5,883,337.14). Book currency is IDR (`capital.currency`, account fields); no FX conversion appears in any bridge. The label is wrong, the arithmetic is IDR — a labelling defect, not a numeric break.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
