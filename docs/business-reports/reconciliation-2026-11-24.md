# Trade, Position and Cash Reconciliation — 2026-11-24

Source: `state/business-snapshot.json` (generated 1795480329690). All figures IDR. The account is **simulated capital** — declared starting capital IDR 1,000,000. No activity outside the snapshot is assumed.

## Position and account figures

| Item | Value (IDR) |
|---|---|
| Cash | 928,351.2869664844 |
| NAV (reported) | 929,954.2645222113 |
| Gross market value (sum of position values) | 271,052.8137528617 |
| Net exposure (long − short) | 1,602.9775557269168 |
| Fees paid | 6,909.340292463753 |
| Realised P&L | −63,738.22499143033 |
| Unrealised P&L | +601.829806105048 |
| Drawdown | 7.004573547778872% |

Two positions are open (`openPositions` 2). AAPL buy 0.02179093985297899 units at 6,256,173.28 = 136,327.8956542943 (unrealised −4,519.48). GLD sell 0.022847996072243058 units at 5,896,574.81 = 134,724.91809856737 (unrealised +5,121.31). Both values equal units × price, and their sum equals reported gross.

## Order/fill matching

27 orders, 27 fills. Every order is `status: filled` and every order ID appears exactly once as a fill's `orderId`; there are no orphan orders or unmatched fills. Side, units and price agree on each pair.

## Do the numbers add up?

- **NAV versus cash + net exposure: reconciles exactly.** 928,351.2869664844 + 1,602.9775557269168 = 929,954.2645222113.
- **NAV versus cash + position value: does not add up.** Cash + gross = 928,351.2869664844 + 271,052.8137528617 = 1,199,404.1007193461, which overstates reported NAV by **IDR 269,449.8361971348**. That gap is exactly twice the GLD short leg (2 × 134,724.91809856737). The cause is presentation: `valueIdr` is stored unsigned for both positions, so a naive sum adds the short instead of subtracting it. NAV is only consistent when shorts are netted.
- **P&L bridge: reconciles exactly.** 1,000,000 − 63,738.22499143033 + 601.829806105048 − 6,909.340292463753 = 929,954.2645222113. Fees are already deducted from NAV; do not subtract them again.
- Leverage 0.2914689722855589 = gross / NAV, consistent.

## Findings

1. The NAV/position-value discrepancy of IDR 269,449.8361971348 is a sign-handling issue, not missing cash: netting the GLD short resolves it. Report net exposure, not gross, against cash.
2. Every fill records `currency: "USD"` while prices, notionals, capital and all account figures are IDR-labelled. The currency tag is inconsistent with the values; no FX rate is present in the snapshot, so no conversion was applied.
3. Fees paid (IDR 6,909.34) appear only as an aggregate; no per-fill fee field exists, so individual trade costs could not be verified.
