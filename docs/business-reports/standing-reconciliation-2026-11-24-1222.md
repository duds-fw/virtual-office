# Standing settlement patrol — 2026-11-24 (12:22 report)

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795494129736 (04:22:09.736Z). All amounts are simulated IDR.

**CLEAR — no cash or position mismatch found.** Every identity below ties exactly; residual differences are floating-point only.

## What was checked

- **Cash vs NAV.** Cash 933,411.2827094197 + net −3,470.7571056701418 = NAV 929,940.5256037496. The book is net short: short-sale proceeds lift cash, while NAV subtracts the marked short liability. Cash therefore sits IDR 3,470.7571056701 *above* NAV; NAV = cash + signed exposure, not cash alone.
- **Exposure.** Gross 275,514.4426570637 = AAPL long 136,021.84277569677 + GLD short 139,492.5998813669. Net −3,470.7571056701 = long − short. Leverage 0.29627103569681534 = gross/NAV; drawdown 7.005947439625045% = (1,000,000 − NAV)/1,000,000.
- **Capital bridge.** 1,000,000 capital + realised −63,738.22499143033 − fees 6,919.480564493683 + unrealised +598.2311596732 (AAPL −4,825.536732256842; GLD +5,423.76789193008) = 929,940.5256037496 NAV.
- **Open positions.** `openPositions` 2 equals the two position entries. AAPL 0.02179093985297899 units matches buy fill `fil_mwd8hwod006`; GLD 0.023709775007278763 = 0.022847996072243058 (`fil_mwokutrj006`) + 0.0008617789350357057 (`fil_mwu2xtwj002`). Marked values equal units × `priceIdr`.
- **Orders vs fills.** 28 filled orders, 28 fills, 28 distinct `orderId`s: strict 1:1. No duplicate fill id, orphan fill or unfilled order; symbol, side, units, price and timestamp agree pairwise. The newest fill remains `fil_mwu2xtwj002` at 02:32:47Z — **no new order or fill since the prior intake**; `tradesToday` 1.
- **Fees.** Only aggregate `feesPaid` 6,919.480564493683 is recorded. No order or fill carries a fee field, so no per-fill fee attribution is made; none was invented.
- **Decisions.** Five skipped, one CL "refused" (data integrity: 30.9% of sessions missing), while `refusals` is empty and `refusalCount` 0 — a ledger-label observation, not a settlement break.

Caveat: fills label `currency` "USD" while prices are `priceIdr`; reconciliation used the IDR fields throughout.
