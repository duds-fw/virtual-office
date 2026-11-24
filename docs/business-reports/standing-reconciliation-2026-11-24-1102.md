# Standing settlement patrol — 2026-11-24 11:02

**Scope.** Inter-intake reconciliation from `/home/stocks/state/business-snapshot.json` only (snapshot date 2026-11-24, generatedAt 1795489329762). All amounts are simulated IDR.

**Clear report.** No cash or position mismatch found. Every recomputed identity matches the snapshot to floating-point precision.

**NAV / cash bridge.** Reported NAV 929,940.5256037496; cash 933,411.2827094197; gross 275,514.4426570637; net −3,470.7571056701418; leverage 0.29627103569681534. Positions: AAPL long 0.02179093985297899 × 6,242,128.32 = 136,021.84277569677; GLD short 0.023709775007278763 × 5,883,337.14 = 139,492.5998813669. Gross = sum of absolute values = 275,514.4426570637 ✓. Net = long − short = −3,470.7571056701418 ✓. NAV = cash + net = 933,411.2827094197 − 3,470.7571056701418 = 929,940.5256037496 ✓. Leverage = gross/NAV = 0.296271 ✓. `openPositions` = 2 matches the two positions.

**Why cash exceeds NAV.** The book is net short by 3,470.7571056701418. Short-sale proceeds sit in cash while the short leg carries an equal negative mark, so cash − NAV = 3,470.7571056701418 = |net|. The newest fill in the ledger, `fil_mwu2xtwj002` for order `ord_mwu2xtwj001` (GLD sell, 0.0008617789350357057 units at 5,883,337.14, notional 5,070.136014965214, filled 02:32:47Z in the prior desk run — no new fill occurred in this patrol), adds exactly this kind of proceeds: cash rises by the notional, the GLD liability rises by the same notional, and NAV is unchanged apart from fees.

**PnL / fees bridge.** Capital 1,000,000 + realised −63,738.22499143033 + unrealised +598.231159673238 (AAPL −4,825.536732256842, GLD +5,423.76789193008) − feesPaid 6,919.480564493683 = 929,940.5256037496 = NAV ✓. Drawdown 7.005947439625045% = (1,000,000 − NAV)/1,000,000 ✓.

**Order/fill integrity.** 28 orders, all `filled`; 28 fills, each with a distinct `orderId` matching one filled order — no missing or orphan fills. The newest order and fill agree on symbol, side, units and price.

**Fees caveat.** No fill carries a fee field; `feesPaid` is aggregate only. Per-fill fee attribution cannot be derived from this snapshot and is not asserted. The newest fill's `currency` tag reads "USD" while its price uses `priceIdr`; treated as a labelling artefact, not a second currency. Snapshot `refusals` is empty (`refusalCount` 0).
