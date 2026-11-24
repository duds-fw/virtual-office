# Standing settlement patrol — 2026-11-24 11:22

**Clear.** No cash or position mismatch found in `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795490529733 ≈ 03:22:09Z). All amounts below are **simulated IDR**.

## What I checked

- **NAV 929,940.5256037496** = cash 933,411.2827094197 + net −3,470.7571056701418 (exact). Independently: capital 1,000,000 + realised PnL −63,738.22499143033 − fees 6,919.480564493683 + unrealised PnL +598.2311596732379 (AAPL −4,825.536732256842, GLD +5,423.76789193008). Both close to floating-point precision.
- **Gross 275,514.4426570637** = |AAPL long 136,021.84277569677| + |GLD short 139,492.5998813669|. Net is long minus short; leverage 0.29627103569681534 = gross/NAV; drawdown 7.0059474% = (1,000,000 − NAV)/1,000,000.
- **Cash identity:** capital + realised PnL − fees − long cost 140,847.37950795362 (AAPL) + short proceeds 144,916.36777329697 (GLD: 139,846.23175833176 + 5,070.136014965214) = 933,411.2827094197. Closes.
- **Open positions: 2**, matching the array. Unit roll-forward over all 28 fills: AAPL long 0.02179093985297899; GLD short 0.023709775007278763 = sells 0.022847996072243058 + 0.0008617789350357057; IWM, XOM, NVDA and XLE flat. No orphan or stale position.
- **Realised PnL** reconstructs from closed fill pairs to −63,738.22499143033 (XLE −18,593.74; XOM −22,252.02; NVDA −22,760.52; IWM −1,950.96; AAPL +6,081.29; GLD −4,262.27).
- **Fills ↔ orders:** 28 filled orders, 28 fills, 28 distinct fill IDs, each with one distinct matching orderId; symbol, side, units, price and timestamp agree pairwise. No duplicate, orphan or partial fill.
- **Fees:** only the aggregate 6,919.480564493683 is recorded — exactly 0.2% of total fill notional 3,459,740.282246842. Orders and fills carry **no per-fill fee field**, so per-fill fees are not recorded; no attribution is invented here.
- **Cash vs NAV under the net short:** cash exceeds NAV by 3,470.7571056701, exactly the absolute net short. Short proceeds sit in cash while the short's mark-to-market value is a negative liability in net, so NAV = cash + net. The excess cash is not unencumbered.
- **New activity since prior intake: none.** Newest order and fill remain ord_mwu2xtwj001 / fil_mwu2xtwj002 at 1795487567779 (02:32:47Z); `risk.tradesToday` = 1 is consistent. `refusals` is empty, `refusalCount` 0; one decision-level refusal (CL data integrity: 30.9% of expected sessions missing).
- **Caveat:** fills carry `currency: "USD"` although prices are `priceIdr`; treated as a metadata label, not a cash difference.
