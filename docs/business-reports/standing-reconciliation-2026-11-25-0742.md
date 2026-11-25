# Standing reconciliation — 2026-11-25 07:42

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt=1795592529920`, date `2026-11-25`.
Method: independent arithmetic over snapshot fields; all figures IDR unless noted. Tolerance: |diff| <= 1e-8 IDR is floating-point noise, not a break.

## NAV bridge
| Component | IDR |
|---|---:|
| capital | 1,000,000.000000000000 |
| realised P&L | -63,738.224991430330 |
| - fees paid | -6,919.480564493683 |
| + unrealised P&L (AAPL -201.200541669317; GLD +4,255.091505926049) | 4,053.890964256732 |
| computed NAV | 933,396.185408332700 |
| stated `account.nav` | 933,396.185408333100 |
| diff (computed - stated) | -4e-10 |

Cross-check: `account.cash + account.net` = 933,411.2827094197 + (-15.097301086614607) = 933,396.1854083331 = stated NAV exactly.
Cross-check: realised + unrealised = -59,684.3340271736; (sell proceeds - buy cost) + net = -59,684.3340271736 (diff ~3e-11).

## Cash bridge (28 fills; notional = fill units x `priceIdr`)
| Component | IDR |
|---|---:|
| sell proceeds (13 fills) | 1,700,035.522760377514 |
| buy cost (15 fills) | -1,759,704.759486464530 |
| - fees paid | -6,919.480564493683 |
| computed cash | 933,411.282709419301 |
| stated `account.cash` | 933,411.282709419700 |
| diff | -4e-10 |

Fees = 0.2% x (proceeds + cost = 3,459,740.282246842044) = 6,919.480564493684 (1e-15 from stated).
Every fill `orderId` maps 1:1 to an order `notionalIdr`; no orphan fills.

## Positions and counts
- Gross from `positions[].valueIdr`: 140,646.178966284320 + 140,661.276267370940 = 281,307.455233655260 vs stated `account.gross` 281,307.455233655300 (diff -5e-11).
- Net from signed positions (AAPL buy +, GLD sell -): -15.097301086620000 vs stated `account.net` -15.097301086614607 (diff -5e-12).
- `account.openPositions` = 2 = `positions.length` = 2 (AAPL long, GLD short).
- `fills.length` = 28 = `orders.length` = 28; all 28 orders `status: "filled"`.

## Defect (non-numeric)
All 28 fills carry `currency: "USD"` beside IDR `priceIdr` and IDR notionals, while capital, account and orders are IDR. The label is wrong; it does not affect any arithmetic above.

## Verdict
RECONCILED — all numeric differences <= 4e-10 IDR (floating-point), plus one non-numeric currency-label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
