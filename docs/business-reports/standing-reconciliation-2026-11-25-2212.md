# Standing reconciliation — 2026-11-25 22:12

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795558329809). All amounts IDR. Recomputed independently from capital, positions, orders and fills.

## NAV bridge
| Component | Value |
|---|---|
| Capital | 1,000,000.000000000 |
| + Realised P&L | -63,738.224991430 |
| − Fees paid | -6,919.480564494 |
| + Unrealised P&L (positions) | -1,198.044191054 |
| = Computed NAV | 928,144.250253022 |
| Stated `account.nav` | 928,144.250253022 |
| Difference | ~4e-13 (floating point) |

Unrealised P&L = -2,236.610953130 (AAPL) + 1,038.566762076 (GLD).

## Cash bridge (from fills)
| Component | Value |
|---|---|
| Capital | 1,000,000.000000000 |
| + Sell proceeds (13 fills) | 1,700,035.522760377 |
| − Buy cost (15 fills) | -1,759,704.759486464 |
| − Fees paid | -6,919.480564494 |
| = Computed cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.282709420 |
| Difference | ~4e-10 (floating point) |

Proceeds and cost are Σ(units × priceIdr), cross-checked against each linked order's `notionalIdr`.

## Gross / net vs positions
- AAPL valueIdr 138,610.768554823; GLD valueIdr 143,877.801011221.
- Computed gross = sum = 282,488.569566044 vs stated `account.gross` 282,488.569566044; diff ~2e-11.
- Computed net = long − short = 138,610.768554823 − 143,877.801011221 = -5,267.032456397 vs stated `account.net` -5,267.032456397; diff ~3e-12.
- Identity: cash + net = 928,144.250253022 = stated nav (diff ~1e-10); gross/nav = 0.304358476055 = stated leverage.

## Counts
- `account.openPositions` 2 vs `positions` array length 2 — match.
- `fills` 28 vs `orders` 28 — match; all 28 `orderId` links resolve 1:1 and every order is `status: filled`. Symbol, side, units and `priceIdr` agree on every linked pair.

## Defect (non-numeric)
- All 28 fills carry `"currency": "USD"` while their price field is `priceIdr` and capital, notionals and account balances are IDR. Label-only: arithmetic uses `priceIdr`, so no numeric break; a consumer trusting `currency` would mislabel 100% of fills.

Verdict: RECONCILED — every numeric bridge closes within floating-point tolerance (~1e-10); one non-numeric currency-label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
