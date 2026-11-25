# Standing settlement reconciliation — 2026-11-25 10:42

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795603329855. All amounts IDR. Differences ≤1e-9 are floating-point residue, not breaks.

## NAV bridge
| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.00 |
| Realised P&L | −63,738.22499143033 |
| Fees paid | −6,919.480564493683 |
| Unrealised: AAPL −201.20054166931698 + GLD +4,255.091505926049 | +4,053.890964256732 |
| Computed NAV | 933,396.1854083327 |
| Stated `account.nav` | 933,396.1854083331 |
| Difference | −0.0000000000004 |

## Cash bridge from fills (one fill per order; notional = units × priceIdr)
| Component | Value (IDR) |
|---|---:|
| 13 sell proceeds | +1,700,035.5227603775 |
| 15 buy costs | −1,759,704.7594864645 |
| Net trade flow | −59,669.2367260870 |
| Fees | −6,919.480564493683 |
| Capital | +1,000,000.00 |
| Computed cash | 933,411.2827094193 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference | −0.0000000000004 |

## Gross / net / exposure
- Gross = AAPL 140,646.17896628432 + GLD 140,661.27626737094 = 281,307.45523365526 vs stated 281,307.4552336553 (diff ~4e-11).
- Net = `nav − cash` = −15.097301086614607, matches stated exactly. It is not the unrealised sum: realised-vs-cash-flow gap −4,068.9882653433 + unrealised +4,053.8909642567 = −15.0973010866.
- Leverage = gross/nav = 0.30138054947224 vs stated 0.30138054947223897.
- Drawdown = (1,000,000 − nav)/1,000,000 = 0.0666038145916669 vs stated 0.06660381459166692.

## Counts
- `account.openPositions` 2 = `positions[]` 2 (AAPL buy, GLD sell).
- `orders[]` 28 = `fills[]` 28; all orders `status: filled`; every `fill.orderId` resolves to one order.

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside IDR `priceIdr`. Capital, NAV, cash, fees and prices are IDR; the label is wrong. No numeric break: a consumer treating `priceIdr` as USD would misvalue by ~16,000×.

Verdict: RECONCILED — every numeric bridge closes within 4e-10; only the fill currency label is defective.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
