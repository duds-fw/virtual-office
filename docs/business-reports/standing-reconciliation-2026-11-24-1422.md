# Standing Settlement Reconciliation — 2026-11-24 14:22

**Scope / source.** Inter-intake settlement and cash-integrity patrol. Single source: `state/business-snapshot.json`, `date 2026-11-24`, `generatedAt 1795501329767` (2026-11-24T06:22:09Z). All amounts are simulated IDR.

**Result: CLEAR.** No cash or position mismatch found. Every figure below reconciles exactly (differences only at floating-point noise).

## What was checked

**NAV bridge — two independent identities, both close:**
- NAV = cash + net = 933,411.2827094197 + (−3,470.7571056701418) = 929,940.5256037496 ✓
- NAV = capital + realised PnL + unrealised PnL − fees = 1,000,000 + (−63,738.22499143033) + 598.231159673238 − 6,919.480564493683 = 929,940.5256037492 ✓ (unrealised = AAPL −4,825.536732256842 + GLD +5,423.76789193008)

**Exposure.** Gross 275,514.4426570637 = |AAPL long 136,021.84277569677| + |GLD short 139,492.5998813669| ✓. Net −3,470.7571056701418 = long − short ✓. Leverage 0.29627103569681534 = gross / NAV ✓. Open positions = 2 (AAPL buy, GLD sell), matching the positions array ✓.

**Cash vs NAV with a net short.** Cash (933,411.28) sits 3,470.76 above NAV (929,940.53) — exactly the magnitude of the net short. The two legs nearly offset; the larger GLD short credits more sale proceeds to cash than the AAPL long consumed, while NAV carries the short's market value as a negative. Cash therefore exceeds NAV by the net short amount; this is expected, not an error.

**Order ↔ fill pairing.** 28 filled orders, 28 fills: a one-to-one match on `orderId` across 28 distinct fill IDs. Symbol, side, units and price agree on every pair; no orphan, duplicate or missing fill. The newest fill is still fil_mwu2xtwj002 at 1795487567779 (02:32:47Z), and the newest order ord_mwu2xtwj001 carries the same timestamp — **no new order or fill since the prior intake**. `risk.tradesToday = 1` is consistent.

**Fees.** Only the aggregate `feesPaid` 6,919.480564493683 is present. No per-fill fee field exists anywhere in the snapshot, so no per-fill attribution is asserted.

**Desk decisions.** Six: five "skipped" (three "already at target", two "no entry signal") and one "refused" (CL data integrity: 30.9% of expected sessions missing).

*Not measurable from this source:* per-fill fee attribution; realised-PnL tie-out to individual closed lots.
