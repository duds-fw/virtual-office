# Standing settlement reconciliation — 2026-11-25 06:32 UTC

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795588329854`. Amounts IDR; all arithmetic independent, from snapshot fields only.

## NAV bridge
- capital 1,000,000.000000000 + realised −63,738.224991430 − fees 6,919.480564494 + unrealised 4,053.890964257 = 933,396.185408333.
- unrealised = AAPL −201.200541669 + GLD +4,255.091505926 = 4,053.890964257.
- computed 933,396.1854083327 vs stated `account.nav` 933,396.1854083331 → diff −4.1e-10 (floating-point noise, not a break).
- cross-check: cash 933,411.2827094197 + net −15.097301086615 = 933,396.1854083331 (exact to 1e-10).

## Cash bridge from fills
- 28 fills: 13 sells proceeds 1,700,035.522760377; 15 buys cost 1,759,704.759486464; net fill flow −59,669.236726087.
- capital + net fill flow − fees = 1,000,000 − 59,669.236726087 − 6,919.480564494 = 933,411.2827094193.
- computed 933,411.2827094193 vs stated `account.cash` 933,411.2827094197 → diff −3.9e-10 (floating-point noise, not a break).
- realised P&L is not cash flow: gap 4,068.988265343 = unrealised 4,053.890964257 − net (−15.097301087); consistent with mark-to-market accounting.

## Gross / net / positions
- gross = |AAPL 140,646.178966284| + |GLD 140,661.276267371| = 281,307.45523365526 vs stated 281,307.4552336553 → diff ~4.4e-14.
- net = long 140,646.178966284 − short 140,661.276267371 = −15.097301086620 vs stated −15.097301086615 → diff ~5.4e-12.
- leverage = gross/nav ≈ 0.301380549472239 vs stated 0.30138054947223897.
- `openPositions` 2 = `positions[]` length 2 (AAPL buy, GLD sell); no unmarked or duplicate position.

## Fills vs orders
- 28 orders, 28 fills; every order status is `filled`.
- 1:1 `orderId` map; each fill matches its order's symbol, side, units and `priceIdr`; no orphan fill, no unfilled order.
- Side split matches on both sides: 13 sells, 15 buys.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` while `priceIdr` (and order `notionalIdr`) are IDR, e.g. `fil_mvy7m2kv002` XLE 0.11804303905864737 @ 1,270,722.96 IDR = 150,000 IDR.
- Labelling defect only: arithmetic used units × `priceIdr`; the currency tag was not used as a number. Not a balance break.

## Verdict
- RECONCILED — NAV, cash, gross/net, position count and fills/orders all close within 1e-9; sole defect is the USD currency label on IDR fills.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
