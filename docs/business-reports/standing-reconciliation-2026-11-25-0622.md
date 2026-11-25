# Standing reconciliation — 2026-11-25 06:22

Source: `state/business-snapshot.json`, generatedAt `1795587729860`. Independent book recon from this snapshot only.

## NAV bridge (IDR)
- capital: 1,000,000.000000000
- realised P&L: -63,738.22499143033
- fees: -6,919.480564493683
- unrealised P&L: +4,053.890964256732 (AAPL -201.20054166931698; GLD +4,255.091505926049)
- computed NAV = 933,396.1854083327
- stated `account.nav` = 933,396.1854083331
- difference = 3.8e-13 (floating point, not a break)

## Cash bridge from fills (IDR)
- capital: 1,000,000
- sell proceeds (13 fills): +1,700,035.5227603776
- buy cost (15 fills): -1,759,704.7594864644
- fees: -6,919.480564493683
- computed cash = 933,411.2827094195
- stated `account.cash` = 933,411.2827094197
- difference = 1.8e-10 (floating point, not a break)

## Gross / net vs positions
- gross = |AAPL 140,646.17896628432| + |GLD 140,661.27626737094| = 281,307.45523365526
- stated gross = 281,307.4552336553; difference = 4e-11 (float)
- net = AAPL buy +140,646.17896628432 - GLD sell 140,661.27626737094 = -15.09730108662
- stated net = -15.097301086614607; difference = 5.4e-12 (float)
- leverage = gross/nav = 0.30138054947; stated = 0.30138054947223897 (match)
- cash + net = 933,411.2827094197 - 15.097301086614607 = 933,396.1854083331 = stated nav exactly

## Counts
- `account.openPositions` = 2 vs `positions` array length = 2 (AAPL buy, GLD sell): match
- `fills` = 28 vs `orders` = 28; all 28 orders status `filled`; 1:1 on `orderId`: match

## Defect (non-numeric)
- All 28 fills carry `"currency": "USD"` beside an IDR-denominated `priceIdr`. Label contradicts the price field's unit: a labelling defect only. Numeric reconciliation above uses `priceIdr` and is unaffected.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
