# Standing reconciliation — 2026-11-25 11:12

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt: 1795605129849`. All amounts IDR. Recomputed independently from positions, orders and fills.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Realised P&L (stated) | -63,738.2249914303 |
| Fees paid | -6,919.4805644937 |
| Unrealised: AAPL -201.2005416693 + GLD +4,255.0915059260 | +4,053.8909642567 |
| **Computed NAV** | **933,396.1854083327** |
| Stated `account.nav` | 933,396.1854083331 |
| Difference | +0.0000000004 |

Cross-check: `cash + net` = 933,411.2827094197 - 15.0973010866 = 933,396.1854083331, matching stated NAV to 1e-10.

## Cash bridge from fills

| Component | IDR |
|---|---:|
| Sell proceeds (13 fills) | +1,700,035.5227603775 |
| Buy cost (15 fills) | -1,759,704.7594864645 |
| Fees (0.2% of 3,459,740.2822468420 gross notional) | -6,919.4805644937 |
| **Computed cash** | **933,411.2827094193** |
| Stated `account.cash` | 933,411.2827094197 |
| Difference | +0.0000000004 |

Fee rate derived, not assumed: `feesPaid / Σ units × priceIdr = 0.002` exactly. Fill notional equals matching order `notionalIdr` on all 28 pairs.

## Gross / net and counts

- Σ|position valueIdr| = 140,646.1789662843 (AAPL long) + 140,661.2762673709 (GLD short) = 281,307.4552336553; stated `gross` 281,307.4552336553 (diff ~4e-11).
- Signed Σ = -15.0973010866; stated `net` -15.097301086614607 (diff ~1e-14). `leverage` = gross/nav = 0.3013805495; stated 0.3013805494722390.
- `positions` array length 2 vs `account.openPositions` 2 (diff 0).
- `orders` 28 vs `fills` 28 (diff 0); all 28 `fill.orderId` values map 1:1 to a filled order id.
- Realised P&L independently rebuilt from 9 round-trip symbol pairs: -63,738.2249916165 vs stated -63,738.2249914303 (diff 1.9e-10).

Differences at 1e-9 or below are floating-point accumulation, not book breaks.

## Defect (non-numeric)

All 28 fills carry `currency: "USD"` beside `priceIdr` (e.g. AAPL 6,454,342.03). The price field is IDR-denominated; the label contradicts it. Labelling defect only — no numeric effect on any bridge, since arithmetic uses `units × priceIdr`.

Verdict: RECONCILED — NAV, cash, gross/net and all counts agree within floating-point tolerance; one non-numeric currency-label defect recorded.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
