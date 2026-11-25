# Standing reconciliation — 2026-11-25 12:42

Source: /home/stocks/state/business-snapshot.json (generatedAt 1795610529883, date 2026-11-25).

## NAV bridge (IDR)
- capital: 1,000,000.000000000
- + realizedPnl: -63,738.22499143033
- - feesPaid: 6,919.480564493683
- + unrealised (2 positions): 4,053.890964256732
- computed NAV: 933,396.1854083327
- stated account.nav: 933,396.1854083331
- difference: ~1e-9 (floating-point)

## Cash bridge from 28 fills (IDR)
- sell proceeds (13 fills): 1,700,035.5227603776
- buy cost (15 fills): 1,759,704.7594864643
- net fill flow: -59,669.2367260867
- - feesPaid: 6,919.480564493683
- + capital: 1,000,000
- computed cash: 933,411.2827094196
- stated account.cash: 933,411.2827094197
- difference: ~1e-9 (floating-point)
- realizedPnl differs from net fill flow by unrealised - net (4,068.988265343347); NAV = cash + net, so no break.

## Gross / net vs positions
- AAPL buy: valueIdr 140,646.17896628432; unrealised -201.20054166931698
- GLD sell: valueIdr 140,661.27626737094; unrealised +4,255.091505926049
- sum |valueIdr|: 281,307.45523365526 vs stated gross 281,307.4552336553 (diff ~1e-9)
- signed sum (+buy / -sell): -15.09730108661461 vs stated net -15.097301086614607 (diff ~1e-9)
- cash + net: 933,396.1854083331 = stated NAV
- gross / NAV: 0.301380549472… = stated leverage 0.30138054947223897
- (capital - NAV) / capital: 0.06660381459166692 = stated drawdownPct

## Counts
- account.openPositions 2 vs positions array length 2 (AAPL, GLD): match
- orders 28 (all status "filled") vs fills 28, 1:1 orderId linkage: match

## Defect (labelling, non-numeric)
- All 28 fills carry currency "USD" beside IDR-denominated priceIdr. Values reconcile as units × priceIdr; the label alone is not a numeric break.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
