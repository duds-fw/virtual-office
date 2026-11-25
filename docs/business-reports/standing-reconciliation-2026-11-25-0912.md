# Standing reconciliation — 2026-11-25 09:12 (generatedAt 1795597929889)

Source: `/home/stocks/state/business-snapshot.json` (read-only). All amounts IDR unless noted.

## NAV bridge
- Capital: 1,000,000.000000000
- Realised P&L: -63,738.22499143033
- Fees paid: -6,919.480564493683
- Unrealised P&L: -201.20054166931698 (AAPL) + 4,255.091505926049 (GLD) = 4,053.890964256732
- Computed NAV: 933,396.1854083327; stated `account.nav`: 933,396.1854083331
- Difference: -3.8e-10 — floating-point noise, not a break.

## Cash bridge (fills: sell proceeds − buy cost − fees)
- Sell proceeds (13 fills): 1,700,035.5227603775
- Buy cost (15 fills): 1,759,704.7594864645
- Fees: 6,919.480564493683
- Net flow: -66,588.71729058068; computed cash: 933,411.2827094193
- Stated `account.cash`: 933,411.2827094197; difference: -4e-10 — float noise.
- Cross-check: cash + net = 933,396.1854083331 = stated NAV.

## Gross / net vs positions
- Gross: |AAPL 140,646.17896628432| + |GLD 140,661.27626737094| = 281,307.45523365526 vs stated 281,307.4552336553; diff -4e-11.
- Net: 140,646.17896628432 − 140,661.27626737094 = -15.09730108662 vs stated -15.097301086614607; diff ~-5e-12.
- Position count: `account.openPositions` 2 = `positions[]` length 2; diff 0.

## Fills vs orders
- `orders[]` 28, all `status: filled`; `fills[]` 28; one fill per `orderId`; diff 0.

## Defect (non-numeric)
- Every fill has `"currency": "USD"` beside an IDR `priceIdr` (e.g. `fil_mwu2xtwj002`: priceIdr 5,883,337.14, currency "USD"). Label/unit mismatch only; numeric reconciliation unaffected.

Verdict: RECONCILED — numeric bridges tie within ~1e-10; one non-numeric currency-label defect recorded.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
