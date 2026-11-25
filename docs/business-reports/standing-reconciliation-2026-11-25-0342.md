# Standing reconciliation — 2026-11-25 03:42

Source: `/home/stocks/state/business-snapshot.json` (generatedAt `1795578129838`). Capital 1,000,000 IDR; simulated book. Amounts IDR unless noted.

## NAV bridge
| Component | Value |
|---|---|
| Capital | 1,000,000.000000000000 |
| Realised P&L | -63,738.224991430330 |
| Fees paid | -6,919.480564493683 |
| Unrealised P&L (AAPL -201.200541669317 + GLD +4,255.091505926049) | +4,053.890964256732 |
| Computed NAV | 933,396.185408332719 |
| Stated `account.nav` | 933,396.185408333100 |
| Difference (stated - computed) | +3.8e-10, floating point |

Cross-checks: `cash + net` = 933,396.185408333093 (diff -7e-12); `(capital - nav)/capital` = 0.0666038145916669 vs `drawdownPct` 0.06660381459166692; `gross/nav` matches `leverage` 0.30138054947223897.

## Cash bridge from fills
Sell proceeds (13 sells): 1,700,035.522760377514
Buy cost (15 buys): -1,759,704.759486464530
Net trade flow: -59,669.236726087016
Fees: -6,919.480564493683
Capital: +1,000,000.000000000000
Computed cash: 933,411.282709419301
Stated `account.cash`: 933,411.282709419700
Difference (stated - computed): +4.0e-10, floating point.

## Gross and net vs positions
AAPL `valueIdr` 140,646.178966284320 (buy); GLD `valueIdr` 140,661.276267370940 (sell).
Sum = 281,307.455233655260 vs `gross` 281,307.455233655300, diff +4.0e-11.
Signed = +140,646.178966284320 - 140,661.276267370940 = -15.097301086614620 vs `net` -15.097301086614607, diff +1.3e-14.
`cash - nav` = +15.097301086614600 = -net. Cash and NAV are the same book viewed with the position mark.

## Position count and fills vs orders
`account.openPositions` 2 = positions array length 2 (AAPL long, GLD short).
Orders 28, all `status: filled`; fills 28; 28 distinct `orderId` links, one fill per order; side, units and `priceIdr` agree with their orders.
Symbol nets from fills: AAPL +0.02179093985297899, GLD -0.023709775007278763 (both open); IWM, XOM, XLE, NVDA net 0. Position set is fully explained.

## Non-numeric labelling defect
All 28 fills carry `"currency": "USD"` beside `priceIdr` (e.g. `fil_mwu2xtwj002`: `priceIdr` 5,883,337.14, `currency` "USD"). Capital, order `notionalIdr`, `valueIdr`, NAV and cash are IDR. No arithmetic break, but a consumer trusting `currency` would apply an FX rate that was never used in the book.

Verdict: RECONCILED — every bridge agrees to ~1e-9 or better (floating point), counts and fill-order links match; one non-numeric currency-label defect recorded.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
