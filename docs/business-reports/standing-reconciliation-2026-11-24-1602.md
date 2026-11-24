# Standing settlement patrol — reconciliation 2026-11-24 16:02

**Source:** `/home/stocks/state/business-snapshot.json` (generatedAt 1795507329841 ≈ 2026-11-24T08:02:09Z). All amounts below are **simulated IDR**, not real money.

**Clear report: no cash or position mismatch found.** Every identity checked ties out.

## What was checked

**NAV bridge.** NAV 929,940.5256037496 = initial capital 1,000,000 + realised PnL (−63,738.22499143033) − fees paid 6,919.480564493683 + unrealised PnL (+598.231159673238: AAPL −4,825.536732256842, GLD +5,423.76789193008). Recomputed 929,940.5256037492 — a difference of 0.0000000004 (floating-point rounding only). Fees are not embedded in realised PnL; they must be subtracted separately.

**Exposure.** Gross 275,514.4426570637 = AAPL long 136,021.84277569677 + GLD short 139,492.5998813669, i.e. 29.63% of NAV. Net −3,470.7571056701 = long minus short, −0.37% of NAV. Leverage 0.29627103569681534 equals gross/NAV. Current drawdown 7.005947439625045%.

**Open positions.** Two in the snapshot — AAPL buy 0.02179093985297899 units and GLD sell 0.023709775007278763 units — matching account.openPositions = 2.

**Cash versus NAV.** Cash 933,411.2827094197 exceeds NAV by exactly 3,470.7571056701, precisely the magnitude of the net short. That is the expected identity, not a discrepancy: NAV = cash + net exposure. Short-sale proceeds are credited to cash while the short leg is carried as a negative mark-to-market claim, so a net-short book must show cash above NAV by the net short amount.

**Order/fill pairing.** 28 filled orders and 28 fills form a 1:1 bijection: each filled order has one distinct matching fill, every fill's orderId is unique, and symbol, side, units and price agree on every pair. The newest fill remains `fil_mwu2xtwj002` at 02:32:47Z — **no new order or fill since the prior intake**.

**Fees.** Per-fill fees are not recorded. Fill objects carry no fee field; the snapshot holds only the aggregate account.feesPaid of 6,919.480564493683. No per-fill or per-strategy fee attribution can be derived from this snapshot, and none is asserted here.

**Desk decisions.** Six: five "skipped" (three "already at target", two "no entry signal") and one "refused" (CL, data integrity: 30.9% of expected sessions missing). `refusals` is empty and refusalCount is 0 — the CL item is a strategy decision, not a settlement refusal.
