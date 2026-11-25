# Standing reconciliation — 2026-11-25 08:22

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795594929853). All amounts IDR.

## 1. NAV bridge
- Capital: 1,000,000
- Realised P&L: -63,738.22499143033
- Fees paid: -6,919.480564493683
- Unrealised P&L (positions sum): -201.200541669317 + 4,255.091505926049 = 4,053.890964256732
- Computed NAV: 933,396.185408332719
- Stated account.nav: 933,396.1854083331
- Difference: ~4e-10 — floating-point residue, not a break.

## 2. Cash bridge (fills)
- Sell proceeds (13 fills): 1,700,035.5227603775
- Buy cost (15 fills): -1,759,704.7594864645
- Fees: -6,919.480564493683
- Capital + sells - buys - fees: 933,411.2827094193
- Stated account.cash: 933,411.2827094197
- Difference: ~4e-10 — floating-point residue, not a break.
- Sums use fill units x priceIdr through each fill's 1:1 order notionalIdr (units/price identical in all 28 pairs).

## 3. Gross / net vs positions
- AAPL long: 0.021790939852979 @ 6,454,342.03 = 140,646.17896628432
- GLD short: 0.023709775007279 @ 5,932,628.05 = 140,661.27626737094 (negative for net)
- Gross = 281,307.45523365526 vs stated 281,307.4552336553 (diff ~4e-11).
- Net = -15.09730108662 vs stated -15.097301086614607 (diff ~5e-12).
- Cross-check: cash + net = 933,396.1854083331 = stated nav (equal to printed digits).

## 4. Counts
- account.openPositions 2 vs positions array 2 (AAPL, GLD) — match.
- Fills 28 vs orders 28, all orders status=filled; 13 sells / 15 buys; 1:1 by orderId.

## 5. Non-numeric defect
- All 28 fills carry "currency": "USD" while their price field is priceIdr in IDR. Labelling defect only; zero numeric effect on the bridges above.

Verdict: RECONCILED — every numeric bridge agrees within 1e-9; one non-numeric fill-label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
