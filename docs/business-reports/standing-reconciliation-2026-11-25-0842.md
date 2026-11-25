# Standing reconciliation — 2026-11-25 08:42

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` `1795596129876` (2026-11-25T08:42:09.876Z). All amounts IDR. Recomputed independently from `capital`, `positions`, `orders`, `fills`; compared with `account`. Hand arithmetic from the raw fields, so residuals ≤1e-9 are floating-point, not breaks.

## 1. NAV bridge
| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000000 |
| + Realised P&L (closed fills) | −63,738.224991430 |
| − Fees paid | −6,919.480564494 |
| + Unrealised P&L (marks) | +4,053.890964257 |
| **= NAV recomputed** | **933,396.185408333** |
| Stated `account.nav` | 933,396.1854083331 |

Difference ≈ −4e-10. Realised: 11 closed sells 1,555,119.154987081 − 14 closed buys 1,618,857.379978511 = −63,738.224991430 (open legs excluded: AAPL buy 140,847.379507954; GLD sells 139,846.231758332 + 5,070.136014965). Unrealised: AAPL −201.200541669 + GLD +4,255.091505926 = 4,053.890964257; GLD mark short = entry 144,916.367773297 − value 140,661.276267371.

## 2. Cash bridge from fills
| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000000 |
| + 13 sell proceeds | 1,700,035.522760378 |
| − 15 buy costs | −1,759,704.759486464 |
| = Net trade flow | −59,669.236726087 |
| − Fees paid | −6,919.480564494 |
| **= Cash recomputed** | **933,411.282709419** |
| Stated `account.cash` | 933,411.2827094197 |

Difference ≈ −4e-10. Fee cross-check: 0.2% × gross turnover 3,459,740.282246842 = 6,919.480564494, matching stated `feesPaid` 6,919.480564493683 to ~1e-12.

## 3. Gross / net / positions
- Gross = AAPL 140,646.178966284 + GLD 140,661.276267371 = 281,307.455233655; stated 281,307.4552336553; diff ≈ −4e-11.
- Net = long 140,646.178966284 − short 140,661.276267371 = −15.097301087; stated −15.097301086614607; diff ≈ −1e-14.
- `cash + net` = 933,411.2827094197 − 15.097301086614607 = 933,396.1854083331 = stated NAV exactly.
- `account.openPositions` 2 vs `positions.length` 2; diff 0. AAPL long 0.02179093985297899, GLD short 0.023709775007278763 (= sell fills 0.022847996072243058 + 0.0008617789350357057).

## 4. Fills vs orders
- `fills.length` 28, `orders.length` 28; all orders `status: "filled"`; diff 0.
- All 28 `fill.orderId` values are unique and map 1:1 to an order with matching symbol, side, units and `priceIdr`; no orphan or duplicate fill.

## 5. Non-numeric defect
All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr`; capital, account, order notionals and risk limits are IDR. This is a labelling defect in metadata only — no numeric bridge is affected and no conversion was applied. It should be routed to the role owning the fill schema.

## 6. Verdict
VERDICT: RECONCILED — every numeric bridge agrees to ≤1e-9; one non-numeric currency-label defect recorded above.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
