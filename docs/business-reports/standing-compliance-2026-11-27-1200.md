# Standing compliance patrol — 2026-11-27 12:00 (office clock)

**Verdict: PARTIAL — code-enforced hard limits PASS, promotion-proof completeness FAIL; nothing material changed since the 11:54 patrol.**

Scope: snapshot data only (`state/business-snapshot.json`, `generatedAt` 1795740130001). Live trading OFF, real capital OFF, external publishing OFF; this office is not a licensed broker/adviser.

Orders and refusals:
- 21 orders, all `filled`; no pending, cancelled or rejected orders. No order or refusal worth noting: `refusals` is empty and `refusalCount` is 0.
- All 21 carry `riskApproval` with empty `warnings`; no order was blocked for risk. Latest order `createdAt` is 1795740130001 — no new order in the current re-stamp cycle.
- Sizing: largest single order 16.33% NAV (152,374.02 IDR), under the 20% single-order cap; the small GLD sell is 5,070.14 IDR = 0.54% NAV, above the 5,000 IDR minimum. These are different orders and must not be conflated.

Risk-reducing orders:
- 11 exits are `reduceOnly:true`, all filled, none blocked. All 11 omit `orderPctOfNav` from `riskApproval.measured` — unchanged from 23:12.

Promotion gate:
- Only 2 of 21 orders carry `backingStrategy` (one risk-opening order and one reduceOnly exit); 15 of 16 risk-opening orders still lack on-order promotion proof — FAIL, unchanged from 23:12.
- Ledger holds 50 promotions plus 2 demotions, all orderless. Promotion `at` values arrive in batches of three about every 10 minutes; the latest are within ~0.3 s of snapshot generation.
- Six demoted strategy records still carry nested `validation.refused` while `validation.result` reads `pass` — unresolved data inconsistency, unchanged.
- NVDA-mean_reversion-entry1-period20: validation.result `fail` (desk-remeasurement, re-measured on 290 bars 2025-09-15 to 2026-11-06); failed: sharpe 0.57 is below 1; out-of-sample sharpe -0.63 is below 0.5. Unpromoted — unchanged.
- Decisions: 5, all `skipped` ("already at target" / "no entry signal") — unchanged.

Book posture (code-enforced limits only):
- 2 open positions (AAPL buy 142,113.82 IDR; GLD sell 142,395.23 IDR), both traceable to filled orders; largest position ~15.26% NAV ≤ 20% NAV; gross 284,509.04 IDR = 30.49% NAV ≤ 100% NAV.
- Leverage 0.305x ≤ 2x; drawdown 6.69% ≤ 25%; 2/6 positions; `risk.tradesToday` 0/20 — PASS. No current day-loss field exists (only per-order historical `dailyChangePct` snapshots), so the 5% max-day-loss cap is not testable from this snapshot — not asserted.

Change since 11:54:
- None in orders, refusals, trades today, decisions, positions, ledger counts or proof coverage. Only `generatedAt`, strategy `updatedAt` and promotion `at` are re-stamped about every 10 minutes with no new orders — the recurring timestamp-only cycle.
- Required follow-up remains: attach on-order promotion evidence for the 15 uncovered risk-opening orders, add `orderPctOfNav` to the 11 reduceOnly exits, and reconcile nested refusals with `validation.result`.