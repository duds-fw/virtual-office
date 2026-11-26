# Standing reconciliation — 2026-11-26 10:35

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795660520597`. Simulated book; all amounts IDR.

## NAV bridge
- capital: 1,000,000.000000
- realised P&L: -63,738.224991
- fees paid: -6,919.480564
- unrealised P&L: +4,053.890964 (AAPL -201.200542; GLD +4,255.091506)
- computed NAV: 933,396.1854083327
- stated `account.nav`: 933,396.1854083331
- difference: 4.0e-10 — floating point, not a break

## Cash bridge (fill units x priceIdr)
- sell proceeds (13 sells): 1,700,035.5227603776
- buy cost (15 buys): 1,759,704.7594864645
- fees: -6,919.480564493683
- computed cash: 933,411.2827094194
- stated `account.cash`: 933,411.2827094197
- difference: 3.0e-10 — floating point, not a break

## Exposure bridge
- gross from positions: 281,307.45523365526 (AAPL 140,646.17896628432 + GLD 140,661.27626737094)
- stated `account.gross`: 281,307.4552336553; difference 4e-11
- net from positions (long - short): -15.097301086620
- stated `account.net`: -15.097301086614607; difference 5.4e-12
- cross-check: cash + net = 933,396.1854083331 = stated NAV
- cross-check: gross / NAV = 0.30138055 = stated `account.leverage`; 1 - NAV/capital = 0.06660381 = stated `account.drawdownPct`

## Counts and labelling
- `account.openPositions` 2 = `positions[]` length 2
- `orders[]` 28 = `fills[]` 28; every `fill.orderId` resolves to exactly one order, all status `filled`
- each fill is 1:1 with its order (identical `units` and `priceIdr`); no partial, orphan or duplicate fills
- defect (labelling, non-numeric): all 28 fills carry `currency: "USD"` next to IDR `priceIdr`; the label contradicts the numeric field. Reconciliation used `priceIdr` / `notionalIdr` only; no amount was converted. `capital.currency` is "IDR"
- per-fill fee amounts: not present in the snapshot; the cash bridge uses the aggregate `account.feesPaid`

## Movement since the 2026-11-25 10:12 patrol
- no new order or fill: last fill `at` 1795487567779, 48.0 h before `generatedAt`; `risk.tradesToday` 0
- the 10:35 desk re-run promoted `XOM-trend-fast10-slow30` (`promotedAt` 1795660520409, 188 ms before `generatedAt`) and re-validated `GLD-momentum-lookback30-threshold0` (`validation.at` 1795660520442); no resulting order or fill yet
- NAV, cash, gross, net, realised P&L, fees paid and both positions are unchanged from the prior patrol

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
