# Standing reconciliation — 2026-11-25 23:02

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795561329863). Amounts IDR. Differences <=1e-9 are IEEE-754 noise, not breaks.

## NAV bridge
| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| + Realised P&L | -63,738.2249914303 |
| - Fees paid | -6,919.4805644937 |
| + Unrealised P&L (2 positions) | -1,198.0441910541 |
| = Computed NAV | 928,144.2502530219 |
| Stated account.nav | 928,144.2502530223 |
| Difference | ~4e-10 |

Unrealised components: AAPL -2,236.6109531304; GLD +1,038.5667620764.
Cross-check: cash + net = 933,411.2827094197 - 5,267.0324563975 = 928,144.2502530222 (diff ~1e-10).

## Cash bridge from fills
| Component | IDR |
|---|---:|
| Sell proceeds (13 fills) | 1,700,035.5227603775 |
| - Buy cost (15 fills) | -1,759,704.7594864646 |
| - Fees paid | -6,919.4805644937 |
| + Capital | 1,000,000.0000000000 |
| = Computed cash | 933,411.2827094192 |
| Stated account.cash | 933,411.2827094197 |
| Difference | ~5e-10 |

## Positions
- Sum valueIdr: AAPL 138,610.7685548232 + GLD 143,877.8010112206 = 282,488.5695660438; stated gross 282,488.5695660438; diff ~2e-11.
- Signed values: +138,610.7685548232 - 143,877.8010112206 = -5,267.0324563975; stated net -5,267.0324563975; diff ~4e-12.
- account.openPositions 2 vs positions array length 2; diff 0.
- gross/nav 0.3043584760548 vs stated leverage 0.3043584760548; (capital-nav)/capital 0.0718557497470 vs stated drawdownPct 0.0718557497470.

## Counts
- orders 28 (all status "filled") vs fills 28; 1:1 by orderId, no duplicates or orphans; diff 0.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` while their price field is `priceIdr` in IDR and capital currency is IDR. Example fil_mwu2xtwj002 priceIdr 5,883,337.14 labelled USD; fil_mvy7m2kv002 priceIdr 1,270,722.96 labelled USD. Labelling defect only: the arithmetic above uses priceIdr numerically, so no numeric impact.

Verdict: RECONCILED — five bridges/counts tie within 1e-9; one non-numeric label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
