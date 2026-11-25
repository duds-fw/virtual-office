# Standing settlement reconciliation — 2026-11-25 04:42

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795581729885`. All amounts IDR. Recomputed from this snapshot alone.

## NAV bridge
- Capital: `1,000,000.00`.
- Realised P&L: `-63,738.22499143033`.
- Fees paid: `-6,919.480564493683`.
- Unrealised P&L: `+4,053.890964256732` (AAPL `-201.20054166931698`, GLD `+4,255.091505926049`).
- Recomputed NAV = 1,000,000 − 63,738.22499143033 − 6,919.480564493683 + 4,053.890964256732 = `933,396.1854083327`.
- Stated `account.nav` = `933,396.1854083331`; difference ≈ `-4e-13` (floating point).
- Drawdown `0.06660381459166692` = 66,603.8146 / 1,000,000 capital — consistent.

## Cash bridge from fills (28 fills, each `units × priceIdr` = its order `notionalIdr`)
- Sell proceeds (13 sells): `1,700,035.5227603775`.
- Buy cost (15 buys): `1,759,704.7594864645`.
- Net traded cash = `−59,669.2367260870`.
- Recomputed cash = 1,000,000 − 59,669.2367260870 − 6,919.480564493683 = `933,411.2827094193`.
- Stated `account.cash` = `933,411.2827094197`; difference ≈ `−4e-10` (floating point).

## Gross, net, positions
- Position values: AAPL buy `140,646.17896628432`, GLD sell `140,661.27626737094`.
- Recomputed gross = `281,307.45523365526` vs stated `281,307.4552336553`; Δ ≈ `−4e-11`.
- Recomputed net = `−15.09730108661462` vs stated `−15.097301086614607`; Δ ≈ `−1e-14`.
- `cash + net` = `933,396.1854083331` = stated NAV exactly to printed precision.
- Cross-check: realised + unrealised + (sells − buys) = `−15.097301086614614` ≈ stated net (Δ ≈ `−7e-15`).
- Stated leverage `0.30138054947223897` ≈ gross / NAV.
- `account.openPositions` = 2 = `positions.length` = 2.
- Position units tie to fills: AAPL buy `0.02179093985297899` is a single fill; GLD net short `0.023709775007278763` = the two unpaired sells `0.0008617789350357057 + 0.022847996072243058` (all other GLD legs pair off).

## Counts and integrity
- `orders.length` = 28, `fills.length` = 28; every order `status: "filled"`.
- All 28 fill `orderId` values map one-to-one to the 28 distinct order ids; no orphan or duplicate fills.

## Non-numeric defect
- Every fill carries `currency: "USD"` beside `priceIdr` values of 1,115,322–6,754,342 and alongside IDR capital, NAV, order `notionalIdr` and fills arithmetic. Mislabelled denomination; no numeric break in this snapshot, but any consumer keying on `currency` for FX or reporting would misstate the book.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
