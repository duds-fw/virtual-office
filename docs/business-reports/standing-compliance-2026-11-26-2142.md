# Standing compliance patrol — 2026-11-26 21:42 (office clock)

VERDICT: Hard-limit posture PASS; promotion-proof completeness FAIL — unchanged from the 21:32 patrol.

- Scope: data-only read of `state/business-snapshot.json`, generated at 1795700529963 (21:42:09.963 office clock). No code, no controls, no trading were exercised.
- Boundaries (role scope, not asserted by the snapshot): live trading OFF, real capital OFF, external publishing OFF; this office is not a licensed broker/adviser.
- Orders: 28 total, all `status: filled`; every one carries `riskApproval` with `warnings: []`. Nothing new worth noting beyond the baseline.
- Notable order: `ord_mwq1q9c9009` is an IWM "orphan exit" for an unpromoted strategy; it was filled with empty warnings — a risk-reducing exit correctly allowed, not a gate bypass.
- Refusals: `refusals: []`, `refusalCount: 0`. No refusal to report.
- Trade count: `risk.tradesToday: 0` against the 20/day cap; kill switch `false`.
- Code-enforced caps (unchanged): 20% NAV per instrument, 100% NAV whole book, 2x leverage, 25% drawdown, 5% max day loss, at most 6 positions, 20 trades/day, 20% NAV per order — none loosened here.
- Book now: NAV 933,129.87 IDR; gross 284,509.04 IDR (30.49% of NAV) ≤ 100%; leverage 0.305x ≤ 2x; drawdown 6.69% ≤ 25%; 2 open positions ≤ 6.
- Open positions: AAPL long 142,113.82 IDR (15.23% NAV) and GLD short 142,395.23 IDR (15.26% NAV), both ≤ 20%; each matches a promoted strategy id, but no order-level proof links ledger to these positions.
- Order measurements: every open order is ≤ 15.14% NAV ≤ 20%; worst post-order position 15.01% ≤ 20%; worst post-order gross/leverage 0.75x ≤ 100%/2x; max post-order positions 5 ≤ 6; worst recorded daily change -4.85%, inside the -5% day-loss cap.
- Risk-reducing orders: all 11 `reduceOnly: true` exits filled with empty warnings; no risk-reducing order was blocked or refused. These 11 omit `orderPctOfNav` — a data-completeness gap, not a limit breach.
- Promotion gate FAIL: 16 of the 17 risk-opening orders carry no on-order promotion proof; only 2 of 28 orders have `backingStrategy` / `strategyPromotedAt`, and one of those two is a reduceOnly exit.
- Ledger: 50 promotions and 2 demotions, all without any order link (`orderId` appears only on the 28 fills), so ledger promotion cannot discharge the per-order proof requirement.
- Consistency FAIL: six demoted strategy records still show `validation.result: pass` while carrying a nested `validation.refused` record; the same contradiction found at 21:32 persists.
- Decisions: five `skipped` decisions (already at target / no entry signal); no forced or override decisions.
- Change check from the snapshot only: counts match the verified baseline — 28 filled orders, 0 refusals, 0 trades today, five skipped decisions, 2 positions, 50 promotions, 2 demotions.
- The newest promotion entries are stamped 21:42:09, immediately before snapshot generation; the snapshot alone cannot show whether they replaced earlier entries, but it shows no new order and no closure of the proof gap.
- Bottom line: numeric risk limits PASS; promotion evidence and validation-record consistency remain the two honest failures. Escalate the proof gap; do not describe the office as fully compliant.
