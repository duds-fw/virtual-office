# Standing compliance patrol — 2026-11-26 22:52 (office clock)

VERDICT: NOT CLEAR — hard-limit posture PASS, but promotion-proof completeness FAILS (16 of 17 risk-opening orders lack on-order promotion proof).

## Hard limits and activity
- Scope: snapshot-only patrol; live trading OFF, real capital OFF, external publishing OFF; not a licensed broker/adviser.
- Orders: 28 total, all `filled`, each with `riskApproval` and empty `warnings`; no cancelled, rejected or partial order worth noting.
- Refusals: 0 (`refusals: []`, `refusalCount: 0`); the "orphan exit" reason is an explanatory note on a fill, not a refusal.
- Daily pace: `risk.tradesToday` 0 vs 20/day cap; five decisions were "skipped"/"already at target" and are not orders. No risk-reducing order was blocked.
- Reduce-only exits: 11 `reduceOnly` exits, all filled with empty warnings; none blocked or refused. Their measured blocks omit `orderPctOfNav` (unchanged gap).
- Risk approval: present on all 28 orders with empty warnings; `killSwitch: false`; no breach flagged.
- Hard limits (code-enforced): one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. No looser limit is implied.
- Observed posture: NAV 933,129.87 IDR, gross 284,509.04 IDR (~30.5% NAV), leverage 0.305x, drawdown 6.69%, 2 open positions — all inside those caps.
- Sizing details: largest single order 16.33% NAV (under 20% cap); the GLD sell notional is 5,070.14 IDR (0.54% NAV), not a large order and not a limit breach.

## Promotion proof and data integrity
- Promotion gate: FAIL — only 2 of 28 orders carry `backingStrategy`/`strategyPromotedAt` (one GLD sell and one reduce-only IWM exit). 16 of 17 risk-opening orders still lack on-order proof, exactly as at 22:42.
- Backed positions: AAPL buy and GLD sell, each ~15% NAV, with promoted strategy IDs on the records; that does not cure the missing on-order proof on most fills.
- Data inconsistency: six demoted strategy records still show `validation.result: "pass"` while nested `validation.refused` lists failures; unchanged since 22:42.
- Ledger: 50 promotions plus 2 demotions, all orderless; demotion reasons cite OOS Sharpe 0.31 < 0.5 and 9 OOS trades < 10. No new order linkage.

## Change check and boundaries
- Change check: `generatedAt` is 1795704730001; promotion ledger entries are re-stamped ~0.3 s before it with no new orders — the known ~10-minute timestamp-only re-stamp cycle. Nothing material changed since the 22:42 patrol.
- Bottom line: no hard-limit breach, no refusal, no risk-reducing order blocked; NOT CLEAR because promotion proof and ledger consistency remain unresolved.
