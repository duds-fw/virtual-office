# Standing Settlement Patrol — Reconciliation (2026-11-24 12:02)

**Scope:** Inter-intake settlement and cash-integrity patrol. **Source:** `/home/stocks/state/business-snapshot.json` (date 2026-11-24; `generatedAt` 2026-11-24T04:02:09Z). **All amounts below are simulated IDR.**

**Result: CLEAR — no cash or position mismatch found.**

## What was checked and reconciled

- **NAV / P&L bridge:** 1,000,000.00 (capital) − 63,738.22499143033 (realised PnL) − 6,919.480564493683 (fees) + 598.231159673238 (net unrealised = −4,825.536732256842 AAPL + 5,423.76789193008 GLD) = 929,940.5256037492, matching stated NAV **929,940.5256037496** to floating-point precision.
- **Gross exposure:** |136,021.84277569677 AAPL| + |139,492.5998813669 GLD| = **275,514.4426570637** — matches stated gross.
- **Net exposure:** +136,021.84277569677 − 139,492.5998813669 = **−3,470.7571056701418** — matches stated net.
- **Leverage:** 275,514.4426570637 / 929,940.5256037496 = **0.29627103569681534** — matches.
- **Open positions:** 2, as stated — AAPL long 0.02179093985297899 units; GLD short 0.023709775007278763 units. GLD short units reconcile exactly to fills `ord_mwokutrj005` (0.022847996072243058) + `ord_mwu2xtwj001` (0.0008617789350357057); AAPL long units match `ord_mwd8hwod005` exactly.
- **Drawdown 7.005947%** — within the 25% ceiling; gross 29.6% of NAV, within the 100% cap.

## Cash versus NAV under the net short

Cash (933,411.2827094197) exceeds NAV (929,940.5256037496) by **3,470.7571056701**, exactly |net exposure|. NAV = cash + net exposure. The book is net short: GLD short-sale proceeds sit in cash but carry a 139,492.5998813669 repurchase liability, which more than offsets the 136,021.84277569677 AAPL long asset; the two net to −3,470.76, so cash is higher than NAV by that amount. This is expected accounting, not a discrepancy.

## Order/fill integrity and activity

All **28** filled orders have exactly **one distinct matching fill** by `orderId` (28 unique fills; no duplicates, no orphans, no unit/price/side differences). **No new order or fill since the prior intake:** the newest fill remains `fil_mwu2xtwj002` at 2026-11-24T02:32:47Z (order `ord_mwu2xtwj001`); nothing in the snapshot postdates it. `tradesToday` = 1.

## Fees, refusals, caveats

Aggregate **feesPaid = 6,919.480564493683**. **Per-fill fees are not recorded** — no fill or order carries a fee field — so no per-fill attribution is possible and none is invented. Top-level `refusals` is empty (`refusalCount` 0); the six decisions are five `skipped` and one `refused` (CL, data integrity: 30.9% of sessions missing) — none affect cash or positions. Fill records carry `currency: "USD"` alongside `priceIdr`; all book values remain simulated IDR.

**Not measurable from this snapshot:** intra-intake cash-flow timing and any balance held outside this account.
