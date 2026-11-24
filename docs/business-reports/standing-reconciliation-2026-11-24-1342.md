# Standing Settlement Patrol — Reconciliation

**Snapshot:** `/home/stocks/state/business-snapshot.json` (date 2026-11-24; `generatedAt` 1795498929790 ≈ 13:42:09Z). Every figure below is taken from that snapshot. **All amounts are simulated IDR.** Scope: settlement and cash integrity between scheduled intakes.

## Result — CLEAR

No cash or position mismatch found. NAV, cash, gross/net exposure, open positions, PnL, fees and fill linkage are internally consistent to floating-point precision (≈1e-9 IDR).

## What was checked

**NAV, two independent routes.**
- Cash + net exposure: 933,411.2827094197 + (−3,470.7571056701) = 929,940.5256037496 = reported NAV (exact).
- Capital + realised + unrealised − fees: 1,000,000 + (−63,738.2249914303) + 598.2311596732 − 6,919.4805644937 = 929,940.5256037492 ≈ NAV (Δ 4e-10).

**Gross / net / leverage.** Gross = |AAPL 136,021.8427756968| + |GLD 139,492.5998813669| = 275,514.4426570637 = reported. Net = 136,021.8427756968 − 139,492.5998813669 = −3,470.7571056701 = reported. Leverage 0.2962710357 = gross/NAV. Drawdown 7.005947% = 1 − NAV/1,000,000.

**Open positions.** 2 reported = 2 present: AAPL long 0.0217909399 units (unrealised −4,825.5367323) and GLD short 0.0237097750 units (unrealised +5,423.7678919). Unrealised total = +598.2311596732.

**Cash vs NAV given the net short.** Cash exceeds NAV by exactly 3,470.7571056701 — the magnitude of the net short. Short-sale proceeds sit in cash, while the GLD short is marked as a negative position value larger than the AAPL long; therefore NAV = cash + net exposure < cash. Expected and correct, not a break.

**Order/fill linkage.** All 28 `status: filled` orders have exactly one distinct matching fill by `orderId` (28 fills, one-to-one; no duplicate, orphan or split fill); units and prices agree. The newest fill is still `fil_mwu2xtwj002` at 02:32:47Z (1795487567779) — **no new order or fill since the prior intake**. `risk.tradesToday` = 1 is consistent with that single fill.

**Fees — not attributable per fill.** `feesPaid` is a book-level cumulative 6,919.4805644937. Fill records carry no fee field; per-fill fees are **not recorded** in this snapshot, so none are attributed here. `refusals` = [] and `refusalCount` = 0.

**Desk decisions — six.** Five `skipped` (three "already at target", two "no entry signal") and one `refused` (CL data integrity: 30.9% of expected sessions missing). The refusal is a decision-level data-integrity guard, not a book-level refusal entry.

## Could not verify
Per-fill fee attribution (no data in snapshot); external custodian/settlement confirmation (snapshot-only patrol).
