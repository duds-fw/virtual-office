# Standing reconciliation — 2026-11-25 03:52 patrol

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795578729841`, date `2026-11-25`.
Method: recompute from `capital`, `fills`, `positions` and `feesPaid`; compare to stated `account.*`. All amounts IDR.

## NAV bridge

| component | value |
|---|---:|
| capital | 1,000,000.000000000 |
| + realised P&L | -63,738.224991430 |
| − fees paid | -6,919.480564494 |
| + unrealised P&L (-201.200541669 + 4,255.091505926) | 4,053.890964257 |
| **computed NAV** | **933,396.185408333** |

Stated `account.nav` 933,396.1854083331; difference ≈ 4e-10 — floating-point, not a break.

## Cash bridge from fills

Sells (13 fills) 1,700,035.522760377; buys (15 fills) 1,759,704.759486465; net trade flow -59,669.236726087.

| component | value |
|---|---:|
| capital | 1,000,000.000000000 |
| + sell proceeds − buy cost | -59,669.236726087 |
| − fees paid | -6,919.480564494 |
| **computed cash** | **933,411.282709419** |

Stated `account.cash` 933,411.2827094197; difference ≈ 4e-10 — floating-point.

## Gross, net and positions

AAPL long 0.021790939853 × 6,454,342.03 = 140,646.178966284; GLD short 0.023709775007 × 5,932,628.05 = 140,661.276267371.

| check | recomputed | stated | difference |
|---|---:|---:|---:|
| gross = Σ abs(valueIdr) | 281,307.455233655 | 281,307.4552336553 | ~4e-11 |
| net = +AAPL − GLD | -15.09730108662 | -15.097301086614607 | ~-5e-12 |
| open positions | 2 (`positions.length`) | 2 (`account.openPositions`) | 0 |

GLD short unrealised: proceeds 139,846.231758332 + 5,070.136014965 = 144,916.367773297, less current value 140,661.276267371 = 4,255.091505926 — matches the position.

## Fills vs orders

28 fills; 28 orders; all order `status: "filled"`; 28 distinct `orderId` values map 1:1 to order ids. Difference 0. Each fill's `units × priceIdr` matches its order `notionalIdr` to display precision.

## Non-numeric labelling defect

All 28 fills carry `currency: "USD"` beside an IDR `priceIdr` (e.g. `fil_mwu2xtwj002`: 5,883,337.14 labelled USD). Capital, orders and account are IDR. This is a label defect only — no bridge term read `currency`, so no amount is affected; a consumer trusting the label would misprice every fill.

Verdict: RECONCILED.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
