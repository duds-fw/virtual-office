# Standing reconciliation — 2026-11-25 07:12

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795590729877. All money figures IDR; fills' `currency: "USD"` is ignored for arithmetic (see Defect).

## NAV bridge
- Capital: 1,000,000.00
- Realised P&L: -63,738.22499143033
- Fees: -6,919.480564493683
- Unrealised P&L: -201.20054166931698 (AAPL) + 4,255.091505926049 (GLD) = +4,053.890964256732
- Capital + realised − fees + unrealised = 933,396.185408332722
- Stated `account.nav`: 933,396.1854083331
- Difference: +3.8e-10 — floating point, not a break.

## Cash bridge from fills
- 13 sells (units × `priceIdr`, cross-checked against order `notionalIdr`): +1,700,035.522760377514
- 15 buys: -1,759,704.759486464530
- Net fill cashflow: -59,669.236726087016
- Capital + net cashflow − fees = 933,411.282709419302
- Stated `account.cash`: 933,411.2827094197
- Difference: +4.0e-10 — floating point, not a break.
- Turnover (sells + buys): 3,459,740.282246842; fees / turnover = 0.0020000000000000 (vs stated fees diff ~1e-12).

## Realised and unrealised cross-check from open legs
- Closed-trade cashflow = net fill cashflow + AAPL open buy (140,847.37950795362) − GLD open sells (5,070.136014965214 + 139,846.23175833176 = 144,916.367773296974) = -63,738.224991430370
- Stated realised P&L: -63,738.22499143033; difference ~4e-14.
- AAPL mark − cost = 140,646.17896628432 − 140,847.37950795362 = -201.20054166930 (vs stated -201.20054166931698, ~2e-11).
- GLD short proceeds − mark = 144,916.367773296974 − 140,661.27626737094 = +4,255.091505926034 (vs stated +4,255.091505926049, ~2e-11).

## Positions, gross, net
- Gross = |AAPL| 140,646.17896628432 + |GLD| 140,661.27626737094 = 281,307.45523365526; stated 281,307.4552336553; difference 4e-11.
- Net = long 140,646.17896628432 − short 140,661.27626737094 = -15.097301086620; stated -15.097301086614607; difference ~5e-12.
- NAV identity: cash + net = 933,396.1854083331 = stated `account.nav` (exact with stated values).
- Position count: `account.openPositions` 2 = positions array length 2 (AAPL buy, GLD sell); no phantom or missing leg.
- Open units match the fills: AAPL 0.02179093985297899; GLD 0.022847996072243058 + 0.0008617789350357057 = 0.023709775007278763.

## Counts and defect
- Orders: 28, all `status: filled`. Fills: 28. One fill per `orderId`, no duplicates or orphans.
- Defect (non-numeric): all 28 fills carry `currency: "USD"` alongside IDR-denominated `priceIdr`. No FX conversion is implied; the label contradicts the price unit and should read IDR. No numeric impact on any bridge above.

VERDICT: RECONCILED — all bridges and counts tie within floating point (<5e-10 IDR); one labelling defect only.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
