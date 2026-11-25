# Standing reconciliation — 2026-11-25 06:12

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795587129871 (2026-11-25T06:12:09.871Z). Simulated book, IDR. Every figure below is derived from this snapshot alone.

## NAV bridge (IDR)
- capital 1,000,000.0000000000
- realised P&L −63,738.22499143033
- fees paid −6,919.480564493683
- unrealised P&L +4,053.890964256732 (AAPL −201.20054166931698; GLD +4,255.091505926049)
- computed NAV = 933,396.1854083327
- stated `account.nav` 933,396.1854083331 → difference −4e-10: floating-point, not a break.

## Cash bridge from fills (IDR)
- 28 fills, one per filled order; fill notional = units × `priceIdr` (matches order `notionalIdr`).
- sell proceeds, 13 fills: 1,700,035.5227603776
- buy cost, 15 fills: 1,759,704.7594864646
- net fill flow: −59,669.2367260870
- fees: −6,919.480564493683
- computed cash = capital + net fill flow − fees = 933,411.2827094192
- stated `account.cash` 933,411.2827094197 → difference −5e-10: floating-point.

## Realised P&L cross-check
- net fill flow − unrealised + net exposure = −63,738.22499143035
- stated `realizedPnl` −63,738.22499143033 → difference −2e-11: internally consistent.

## Gross, net, positions
- positions: AAPL buy 140,646.17896628432; GLD sell 140,661.27626737094.
- sum of values 281,307.45523365526 vs `account.gross` 281,307.4552336553 → −4e-11.
- long − short = −15.09730108662 vs `account.net` −15.097301086614607 → −5e-12.
- `account.leverage` 0.30138054947223897 = gross ÷ nav.
- `account.openPositions` 2 = `positions` array length 2; units agree with open fills (AAPL buy 0.02179093985297899, GLD net short 0.023709775007278763).

## Counts and labelling defect
- orders 28, all `status: filled`; fills 28; every `fill.orderId` maps to one unique `order.id`; no orphans or duplicates.
- Defect (non-numeric, all 28 fills): `currency: "USD"` sits beside IDR `priceIdr` (e.g. GLD 5,883,337.14). Numeric work uses `priceIdr`; the label is wrong and should be IDR — misleading, but zero arithmetic impact.

## Verdict
RECONCILED — every numeric bridge agrees within floating-point tolerance (<1e-9); sole defect is the fill `currency` label.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
