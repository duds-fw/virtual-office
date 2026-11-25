# Standing reconciliation — 2026-11-25 13:02

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795611729849). Amounts IDR; simulated book.

## NAV bridge
- Capital: 1,000,000.0000000000
- Realised P&L: -63,738.2249914303
- Fees paid: -6,919.4805644937
- Unrealised P&L (2 positions): +4,053.8909642567
- Computed NAV: 933,396.1854083327
- Stated `account.nav`: 933,396.1854083331
- Difference: +0.0000000004 (~4e-10, floating point)
- Cross-check `cash + net`: 933,411.2827094197 - 15.0973010866 = 933,396.1854083331 (~1e-11)

## Cash bridge (28 fills)
- Sell proceeds (13): 1,700,035.5227603775
- Buy cost (15): 1,759,704.7594864645
- Net fill flow: -59,669.2367260870
- Fees: -6,919.4805644937
- Computed cash = capital + net flow - fees: 933,411.2827094193
- Stated `account.cash`: 933,411.2827094197
- Difference: +0.0000000004 (~4e-10, floating point)

## Gross / net / positions
- AAPL buy: 0.021790939853 @ 6,454,342.03 = 140,646.17896628432; unrealised -201.2005416693
- GLD sell: 0.023709775007 @ 5,932,628.05 = 140,661.27626737094; unrealised +4,255.0915059260
- Gross computed: 281,307.45523365526; stated: 281,307.4552336553 (~4e-11)
- Net computed (long - short): -15.09730108661462; stated: -15.097301086614607 (~1e-14)
- Positions array: 2; `account.openPositions`: 2 (diff 0)
- Leverage 0.30138055 = gross / nav; drawdown 0.06660381 = 1 - nav / capital

## Fills vs orders
- Orders: 28, all status `filled`; fills: 28; diff 0
- All 28 `fill.orderId` values map 1:1 to orders; units and `priceIdr` match each pair

## Defect (labelling, non-numeric)
- All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr`; capital and account are IDR. No FX is implied or applied; arithmetic above treats `priceIdr` as IDR.

VERDICT: RECONCILED

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
