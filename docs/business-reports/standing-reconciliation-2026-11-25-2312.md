# Standing settlement reconciliation — 2026-11-25 23:12

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795561929802).
Independent recomputation; differences <1e-9 are floating-point, not breaks.

## NAV bridge
| component | value (IDR) |
|---|---:|
| capital | 1,000,000.000000000000 |
| realised P&L | -63,738.224991430330 |
| fees paid | -6,919.480564493683 |
| unrealised P&L (AAPL -2,236.610953130443 + GLD +1,038.566762076353) | -1,198.044191054091 |
| **computed NAV** | **928,144.250253021900** |
| stated account.nav | 928,144.250253022300 |
| difference (computed - stated) | -0.000000000400 |

## Cash bridge (fills: 13 sells, 15 buys)
| component | value (IDR) |
|---|---:|
| capital | 1,000,000.000000000000 |
| sell proceeds | +1,700,035.522760377500 |
| buy cost | -1,759,704.759486464500 |
| net traded cash | -59,669.236726087000 |
| fees | -6,919.480564493683 |
| **computed cash** | **933,411.282709419200** |
| stated account.cash | 933,411.282709419700 |
| difference (computed - stated) | -0.000000000500 |

## Gross / net vs positions
- gross computed = 138,610.768554823180 (AAPL long) + 143,877.801011220640 (GLD short abs) = 282,488.569566043820; stated 282,488.569566043800; diff +0.000000000020.
- net computed = +138,610.768554823180 - 143,877.801011220640 = -5,267.032456397460; stated -5,267.032456397457; diff -0.000000000003.
- cross-check: cash + net = 933,411.282709419700 - 5,267.032456397457 = 928,144.250253022300 = stated nav exactly.
- realised vs traded cash: realisedP&L -63,738.224991430330 minus net traded cash -59,669.236726087000 = -4,068.988265343330, equal to net - unrealised = -5,267.032456397457 + 1,198.044191054091 = -4,068.988265343366 (net cost basis of open positions). Identity holds.

## Counts
- openPositions 2 == positions array length 2.
- fills 28 == orders 28; one fill per orderId, all orders status "filled".

## Defect (non-numeric labelling)
- All 28 fills carry `currency: "USD"` while `priceIdr` is denominated in IDR (e.g. 6,360,935.76). Label contradicts field units; numeric reconciliation uses `priceIdr` and is unaffected. Fix the label, not the numbers.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
