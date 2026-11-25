# Standing reconciliation — 2026-11-25 12:12

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795608729941. All amounts IDR; arithmetic below uses snapshot fields only.

## NAV bridge
| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000 |
| Realised P&L | -63,738.224991430 |
| Fees paid (subtract) | -6,919.480564494 |
| Unrealised P&L | +4,053.890964257 |
| Computed NAV | 933,396.185408333 |
| Stated `account.nav` | 933,396.185408333 |
| Difference | ~-4e-10 |

Unrealised parts: AAPL long -201.200541669; GLD short +4,255.091505926. The residue is floating-point, not a break. Cross-check: cash + net = 933,411.2827094197 + (-15.097301086614607) = 933,396.1854083331, stated NAV.

## Cash bridge from fills
| Component | IDR |
|---|---:|
| Sell proceeds (13 fills) | 1,700,035.522760378 |
| Buy cost (15 fills) | -1,759,704.759486465 |
| Fees paid | -6,919.480564494 |
| Computed cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.282709420 |
| Difference | ~-5e-10 |

Each fill's units x priceIdr reproduces its order's `notionalIdr`. Trade flow alone is -59,669.236726087; capital plus that flow less fees gives the stated cash.

## Exposure, counts, realised cross-check
Gross = 140,646.178966284 (AAPL long) + 140,661.276267371 (GLD short) = 281,307.455233655 vs stated 281,307.4552336553 (diff ~4e-11).
Net = +140,646.178966284 - 140,661.276267371 = -15.097301086615 vs stated -15.097301086614607 (diff ~-1e-11). Leverage gross/nav = 0.30138054947, matches stated.
Positions: 2 entries in `positions` vs `account.openPositions` 2 — match.
Orders/fills: 28 orders, all `status: filled`; 28 fills, one distinct `orderId` per order — 1:1 (13 sells, 15 buys) — match.
Open basis: AAPL buy 140,847.379507954 - mark 140,646.178966284 = -201.200541670; GLD short proceeds (139,846.231758332 + 5,070.136014965) - mark 140,661.276267371 = +4,255.091505926. Closed-fill realised P&L = -63,738.224991430 vs stated -63,738.22499143033 (diff ~-4e-11); fees are excluded there and subtracted in the NAV bridge, so no double count.

## Defect (non-numeric)
All 28 fills carry `currency: "USD"` while `priceIdr` and the whole book are IDR. Labelling defect only: no amount was converted, so the bridges are unaffected; any consumer trusting `currency` over the field name will misread the book.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
