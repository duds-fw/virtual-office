# Standing compliance patrol — 2026-12-07 06:04

**Verdict: PARTIAL — code-enforced limits PASS; promotion-proof completeness FAIL; no new orders/refusals since 05:33.**

Snapshot: `generatedAt` 1796594643097. Live trading OFF, real capital OFF, external publishing OFF; not a licensed broker/adviser.

Orders/refusals: 30 orders, all `filled`; no pending/cancelled/rejected. `refusals` empty, `refusalCount` 0. All 30 `riskApproval.warnings` empty. 15 `reduceOnly` exits and 15 risk-opening orders. 11 of 30 orders carry `backingStrategy` (5 risk-opening); 10 of 15 risk-opening orders lack on-order promotion proof. All 15 exits omit `orderPctOfNav`. Latest order `ord_mxbb9tmy001` (XMRUSD sell, orphan exit, filled); no new order this cycle. Decisions: 3, all `skipped`.

Promotion gate: ledger has 50 promotions and 2 demotions. 8 pass records still carry nested `validation.refused`. Recent demotions: XMRUSD (Sharpe 0.93 < 1); GLD momentum variant (OOS Sharpe 0.36 < 0.5).

Book: 1 open GLD sell, 139,200.70 IDR (~15.30% NAV); gross 15.30% NAV, leverage 0.153x, drawdown 8.997%, positions 1/6, tradesToday 0/20, killSwitch false — PASS. Max daily loss not testable from snapshot.

Follow-up: attach promotion proof for 10 risk-opening orders, add `orderPctOfNav` to 15 exits, reconcile 8 nested refusals.