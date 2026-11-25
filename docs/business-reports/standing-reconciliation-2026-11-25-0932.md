# Standing reconciliation — 2026-11-25 09:32

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795599129863.
Recomputed from primitive fields only; stated fields used solely as the comparison side. Amounts in IDR.

## NAV bridge

| Component | IDR |
|---|---:|
| capital | 1,000,000.000000000 |
| + realised P&L | -63,738.224991430 |
| − fees paid | -6,919.480564494 |
| + unrealised (AAPL -201.200541669; GLD +4,255.091505926) | +4,053.890964257 |
| recomputed NAV | 933,396.185408333 |
| stated `account.nav` | 933,396.185408333 |
| difference | ~4e-13 |

## Cash bridge (28 fills)

| Component | IDR |
|---|---:|
| capital | 1,000,000.000000000 |
| + sell proceeds (13 sells) | +1,700,035.522760378 |
| − buy cost (15 buys) | -1,759,704.759486465 |
| − fees paid | -6,919.480564494 |
| recomputed cash | 933,411.282709419 |
| stated `account.cash` | 933,411.282709420 |
| difference | ~4e-10 |

## Gross, net and cross-checks

- positions: AAPL long 140,646.178966284; GLD short 140,661.276267371.
- gross recomputed 281,307.455233655 vs stated 281,307.455233655; diff ~2e-11.
- net recomputed -15.097301087 vs stated -15.097301087; diff <1e-12.
- cash + net = 933,396.185408333 = stated NAV; diff ~4e-10.
- gross / NAV = 0.301380549 = stated leverage 0.301380549; diff <1e-12.
- realised + unrealised = -59,684.334027174; (sell − buy) + net = -59,684.334027174; diff ~3e-14 (no double count).
- sell − buy − fees = -66,588.717290681 vs realised -63,738.224991430; gap 2,850.492299250 is offset by unrealised vs signed position value.

## Counts

- `account.openPositions` 2 vs `positions.length` 2; diff 0.
- `orders.length` 28 vs `fills.length` 28; diff 0.
- 28/28 fills carry an `orderId` present in orders; all 28 orders `status: filled`.

## Defect (non-numeric)

All 28 fills label `currency: "USD"` beside `priceIdr` values in millions of IDR, while capital and account fields are IDR. This is a labelling defect only; it changes no bridge above because the numerics were read from `priceIdr` / `notionalIdr`.

Differences at or below ~1e-9 are floating-point representation, not book breaks.

VERDICT: RECONCILED — all bridges, values and counts agree within floating-point precision; one currency-label defect logged.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
