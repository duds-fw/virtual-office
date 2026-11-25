# Standing reconciliation — 2026-11-25 04:12

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt 1795579929869`. All amounts IDR. Recomputed from primitives (capital, fills, positions); nothing written back.

## NAV bridge
| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| + Realised P&L | -63,738.2249914303 |
| − Fees paid | -6,919.4805644937 |
| + Unrealised P&L (AAPL -201.2005416693; GLD +4,255.0915059260) | +4,053.8909642567 |
| = Computed NAV | 933,396.1854083328 |
| Stated `account.nav` | 933,396.1854083331 |
| Difference (computed − stated) | -0.0000000003 (~3e-10: floating point, not a break) |

## Cash bridge (fills)
| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| + Sell proceeds (13 fills) | +1,700,035.5227603777 |
| − Buy cost (15 fills) | -1,759,704.7594864645 |
| − Fees paid | -6,919.4805644937 |
| = Computed cash | 933,411.2827094195 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference (computed − stated) | -0.0000000002 (~2e-10: floating point, not a break) |

Cross-check: net trading cash −59,669.2367260868; open-unit cost basis +4,068.9882653434 (AAPL long 140,847.3795079540; GLD short proceeds 144,916.3677732970) gives realised P&L −63,738.2249914304 vs stated −63,738.2249914303 (~1e-10).

## Gross, net, counts
- Gross = reposition values 140,646.1789662843 (AAPL) + 140,661.2762673709 (GLD) = 281,307.4552336553; stated `gross` 281,307.4552336553; difference ~4e-11.
- Net = signed values +140,646.1789662843 − 140,661.2762673709 = −15.0973010866146; stated `net` −15.0973010866146; difference ~1e-14. Also `nav − cash` = −15.097301086614607 exactly.
- `openPositions` 2 vs `positions[]` length 2: difference 0. GLD short units 0.023709775007278763 = fills 1 + 4 units; AAPL long units 0.02179093985297899 = fill 11 units.
- `fills` 28 vs `orders` 28, all orders `status: filled`, 1:1 on `orderId`: difference 0.

## Defect (non-numeric)
- All 28 fills carry `"currency": "USD"` beside an IDR-denominated `priceIdr` (e.g. `fil_mwu2xtwj002`: priceIdr 5,883,337.14, currency "USD"). Labelling defect only; reconciliation uses `units × priceIdr`, so no numeric impact.

VERDICT: RECONCILED — all bridges and counts tie within floating-point tolerance (~3e-10); only defect is the fills' currency label.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
