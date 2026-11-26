# Standing Compliance Patrol — 2026-11-27 02:00

**Verdict: CLEAR (WATCH: known proof gaps unchanged).** No hard-limit breach, refusal, or kill-switch signal observed in snapshot; residual proof/field gaps remain observable.

## Snapshot
- `generatedAt`: 1795713129964 (2026-11-27)
- `tradesToday`: 0 | `refusalCount`: 0 | `refusals`: [] | `killSwitch`: false
- Positions: 2 (AAPL buy 142,113.82 IDR; GLD sell 142,395.23 IDR)
- Gross/NAV: 284,509.04 / 933,129.87 = 30.49% | Leverage: 0.3049x | Drawdown: 6.687%

## Order Compliance
- Orders: 28 total, 28 `filled`, 28 with `riskApproval`, 0 refusals.
- Largest order notional: `ord_mw0eheuq001` GLD buy reduceOnly 152,374.02 IDR = 16.33% of current NAV (933,129.87); approval-time measured 152,374.02 / 982,240.37 = 15.51% NAV (`reduceOnly:true`, `orderPctOfNav` not recorded) — under 20% NAV order limit.
- Reduce-only exits: 11/11 filled; all omit `orderPctOfNav` in `riskApproval.measured` (observable reduceOnly exits include ord_mwq1q9c9009, mwn41qbt001, mwk6t684001, mwe95qfj003, mwe95qen001, mwd8hwme003, mwbrmhnn001, mw5whdjb015, mw5whdin013, mw2yqwkb005, mw0eheuq001).

## Hard Limits (code-enforced)
| Limit | Observed | Status |
|---|---:|---|
| 20% NAV one instrument | AAPL 15.23%, GLD 15.26% of NAV | PASS |
| 100% NAV whole book | Gross 30.49% NAV | PASS |
| 2x leverage | 0.3049x | PASS |
| 25% drawdown | 6.687% | PASS |
| 5% day loss | No current day-loss field; `account.net` is not day-loss | **NOT TESTABLE/NOT ASSERTED** |
| 6 positions | 2 open | PASS |
| 20 trades/day | tradesToday 0 | PASS |
| 20% NAV one order | Largest 16.33% current / 15.51% approval-time | PASS |

## Proof/Field Gaps (snapshot-observable only)
- **On-order promotion proof:** partial — some orders carry `strategyId`/`strategyPromotedAt`/`backingStrategy` (e.g., ord_mwu2xtwj001, mwn41qbt001); not uniformly present.
- **`orderPctOfNav` on exits:** 11/11 reduceOnly exits omit `orderPctOfNav`.
- **Demoted-but-pass records:** observable (e.g., `XOM-trend-fast10-slow30` validation pass but demoted with refused failures; similar pass+refused/demoted patterns present).
- **Orderless ledger entries:** not observable in snapshot.

## Baseline Comparison (gen 1795712530099)
- Prior: 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest order ord_mw0eheuq001 GLD buy reduceOnly 152,374.02 IDR ~16.33% NAV, 11/11 reduceOnly exits filled omitting `orderPctOfNav`, proof gaps unchanged.
- **Material change:** none observed. Same counts/exposure/drawdown/largest-order/proof-gap profile; `generatedAt` advanced to 1795713129964.
