# Standing Reconciliation — 2026-11-25 06:02

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795586529835.
Simulated book, IDR. Stated `account.nav` = 933,396.1854083331.

## NAV bridge (capital + realised − fees + unrealised)
- capital ........................... 1,000,000.0000000000
- realisedPnl ....................... -63,738.2249914303
- feesPaid .......................... -6,919.4805644937
- unrealised ........................ +4,053.8909642567 (AAPL -201.2005416693 + GLD +4,255.0915059260)
- computed NAV ...................... 933,396.1854083327
- stated account.nav ................ 933,396.1854083331
- difference ........................ +0.0000000004 (4e-10) — float noise, not a break

## Cash bridge from fills (sell proceeds - buy cost - fees)
- sell proceeds (13 fills) .......... 1,700,035.5227603775
- buy cost (15 fills) ............... 1,759,704.7594864645
- net fill cashflow ................. -59,669.2367260870
- capital + cashflow - fees ......... 933,411.2827094193
- stated account.cash ............... 933,411.2827094197
- difference ........................ +0.0000000004 (4e-10) — float noise, not a break

## Gross / net vs positions
- AAPL valueIdr 140,646.17896628432 (buy); GLD valueIdr 140,661.27626737094 (sell)
- gross = |AAPL|+|GLD| = 281,307.45523365526 vs stated 281,307.4552336553 -> delta 4e-14
- net = +AAPL -GLD = -15.09730108662 vs stated -15.097301086614607 -> delta ~5e-12
- leverage = gross/nav = 0.3013805495 vs stated 0.30138054947223897 -> match

## Counts
- openPositions 2 vs positions array 2 (AAPL, GLD) -> match
- fills 28 vs orders 28; fill.orderId <-> order.id 1:1; all 28 orders status "filled" -> match

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` (e.g. 5,883,337.14). Label contradicts the price unit; numeric reconciliation is unaffected.

## Verdict
RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
