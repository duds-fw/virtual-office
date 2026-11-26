# Standing compliance patrol — 2026-11-26 20:52 (office clock)

VERDICT: Hard limits PASS, but promotion-proof completeness FAIL — the 20:42 proof gap is still open.

- Scope: snapshot only (`business-snapshot.json`, generatedAt 1795697529961 = 2026-11-26 20:52 office clock). No live trading, no real capital, no external publishing. Not a licensed broker or adviser.
- Orders worth noting: none new. 28 orders on file, all `filled`; no pending, cancelled or rejected order in the snapshot.
- Refusals: `refusals: []`, `refusalCount: 0`. Nothing blocked, so no risk-reducing order was ever refused; all 11 `reduceOnly: true` exits are filled.
- Orders today vs 20/day: `risk.tradesToday: 0` (0/20). Highest per-order measured `tradesToday` is 3 at fill time, all historical.
- Risk approval on orders: all 28 orders carry a `riskApproval` block with warnings `[]`; none bypassed the gate.
- One instrument 20% NAV: largest open position is GLD sell at IDR 142,395 / NAV 933,130 = 15.3%; AAPL buy 15.2%. Both under the 20% cap.
- Whole book 100% NAV: gross IDR 284,509 / NAV 933,130 = 30.5% — inside.
- Leverage 2x: measured 0.305x — inside. Drawdown 25%: 6.69% — inside. Max day loss 5%: no daily breach visible (realized −6.37% is cumulative, not today's loss).
- At most 6 positions: 2 open — inside. One order 20% NAV: largest on-order `orderPctOfNav` 15.01% — inside.
- Promotion gate: 1 of 17 risk-opening orders carries on-order `backingStrategy` proof; 16 still lack it. All 11 `reduceOnly` exits omit `orderPctOfNav` (documentation gap, not a limit breach).
- Backed positions: AAPL and GLD both sit under promoted strategies (`AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`, status `promoted`).
- Data inconsistency unchanged: six demoted strategy records carry nested `validation.refused` promotion failures while `validation.result` still reads `pass`.
- Promotion ledger unchanged: three fresh entries (IWM, GLD-...-02, AAPL) have no following order — unverified, not counted as executed.
- Decisions this tick: five `skipped` (already at target / no entry signal). No new order generated.
- Change since 20:42: none observable. Order count, 0 refusals, 0 trades today, limit posture and all three proof defects match the verified baseline.
- Open issue (unchanged): promotion proof is not complete on order records; hard-limit PASS must not be read as full compliance PASS.
