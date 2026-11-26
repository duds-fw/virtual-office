# Standing compliance patrol — 2026-11-26 20:32 (office clock)
**Verdict: hard-limit posture PASS, but promotion-proof completeness FAIL — no change in orders/refusals since the 20:22 baseline, and the proof gap persists.**

- Source: `business-snapshot.json` generatedAt 1795696329964; read as data only.
- Orders: 28 on file, all `status: filled`; newest `createdAt` 1795487567779. No order worth noting as anomalous; none follows the fresh promotion entries.
- Refusals: `refusals: []`, `refusalCount: 0` — no refusal worth noting.
- Trades today: `risk.tradesToday: 0`, well under 20/day; highest per-order measured `tradesToday` is 3.
- Risk approval: all 28 orders carry `riskApproval`, each with empty `warnings`; every measured value is inside the code-enforced caps.
- Risk-reducing orders: 11 `reduceOnly: true` exits, all filled; none blocked or refused.
- Promotion gate: 16 of 17 risk-opening orders still lack on-order `backingStrategy` promotion proof; only one has it. FAIL persists.
- ReduceOnly proof gap: all 11 exits omit `orderPctOfNav` from `riskApproval.measured`; no on-record proof of the one-order 20% NAV cap for those exits.
- Data inconsistency: six demoted strategy records still carry nested `validation.refused` while `validation.result` reads `pass` (e.g. XOM OOS sharpe 0.31 refused, yet pass). Unresolved.
- Fresh promotions: three ledger entries at 1795696329641 (AAPL), 1795696329676 (GLD-02), 1795696329690 (IWM); the newest order predates all three, so no following order — unverified.
- Backed positions: AAPL and GLD, both mapped to promoted strategies with `demotedAt: null`; each position is ~15.2% of NAV.
- Hard limits (code-enforced only): one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV — no looser limit applies.
- Measured posture: NAV 933,129.87 IDR; gross/exposure 284,509.04 IDR (~30.5% NAV), leverage 0.305x, drawdown 6.69%, 2 open positions — all inside the caps.
- Daily loss: account net -281.41 IDR (~0.03% NAV), inside the 5% cap; no breaching `dailyChangePct` appears in the orders.
- Kill switch: `false`; limit configuration matches the baseline.
- Change vs 20:22: none in orders, refusals, trades today, or risk approvals; the promotion ledger has been re-stamped again with the same three strategies, and the proof plus consistency failures remain.
- Recommendation: do not treat the promotion gate as satisfied; require on-order promotion proof and `orderPctOfNav` on reduceOnly approvals, and reconcile `validation.result` with nested refusals before promotion-dependent action.
- Boundaries: live trading OFF; real capital OFF; external publishing OFF. Not a licensed broker/adviser; this is an internal patrol, not advice or execution.
