# Standing settlement patrol — reconciliation 2026-11-24 16:22

**Source:** `state/business-snapshot.json` only (date 2026-11-24, generatedAt 1795508529752). All amounts are **simulated IDR**.

**Clear report:** no cash or position mismatch found.

## What was checked

**NAV and cash.** Cash 933,411.2827094197 plus net exposure −3,470.7571056701 equals NAV 929,940.5256037496 (exact to float rounding). Cash exceeds NAV by 3,470.76: the book is net short, so short-sale proceeds sit in cash while the GLD short is carried as a negative mark. Cash and NAV therefore differ by exactly the net short, and the two offset — there is no unexplained cash.

**Exposure.** AAPL long 136,021.8427756968 plus GLD short 139,492.5998813669 gives gross 275,514.4426570637; long minus short gives net −3,470.7571056701. Gross / NAV = 0.2962710357, matching reported leverage. Both position market values reproduce from units × price (AAPL 0.02179093985297899 × 6,242,128.32; GLD 0.023709775007278763 × 5,883,337.14). Open positions = 2, matching the two position records.

**PnL and fees.** Realised −63,738.2249914303; unrealised = AAPL −4,825.5367322568 + GLD +5,423.7678919301 = +598.2311596732. Capital 1,000,000 + realised + unrealised − fees 6,919.4805644937 = 929,940.5256037496, tying to NAV. Only the aggregate `feesPaid` is recorded; fills carry no fee or commission field, so **per-fill fees are not available** and no fee attribution is invented.

**Orders and fills.** All 28 orders are `filled`, and all 28 fills carry a distinct `orderId`; every order has exactly one fill and no fill is duplicated or orphaned. Symbol, side, units and price agree on each pair. The newest fill is `fil_mwu2xtwj002` at 1795487567779 (02:32:47Z) — unchanged from the prior intake, so **no new order or fill occurred**. `tradesToday` = 1 is consistent.

**Decisions.** Six desk decisions: five skipped (three "already at target", two "no entry signal") and one refused (CL data integrity: 30.9% of sessions missing). The top-level `refusals` array is empty (`refusalCount` 0) — the CL refusal is a desk action, not a stored refusal record.

**Not measured:** anything outside this snapshot (broker settlement files, actual cash movement timing). This is a snapshot-internal integrity check.
