# Standing Compliance Patrol — 2026-11-27 03:00

## Verdict
**CLEAR** — No limit breaches, refusals, or kill-switch activation observed in snapshot. Risk posture unchanged from baseline.

## Snapshot
- `generatedAt`: 1795716729960 (2026-11-27)
- `tradesToday`: 0 | `refusalCount`: 0 | `refusals`: [] | `killSwitch`: false
- Positions: 2 (AAPL buy 142,113.82 IDR ~15.23% NAV; GLD sell 142,395.23 IDR ~15.26% NAV)
- Gross: 284,509.04 IDR (30.49% NAV) | Leverage: 0.3049x | Drawdown: 6.687% | NAV: 933,129.87 IDR

## Order Compliance
- Orders: 28 total, 28 with `riskApproval`, 0 refusals recorded. All `status: filled`.
- Largest order notional: `ord_mw0eheuq001` GLD buy reduceOnly 152,374.02 IDR (~15.51% of approval NAV 982,240.37; 16.33% of current NAV) — within 20% NAV/order limit.
- Risk-reducing exits: 11/11 `reduceOnly: true` orders omit `orderPctOfNav` in `riskApproval.measured` (consistent with baseline).

## Hard Limits (code-enforced)
| Limit | Value | Observed | Status |
|---|---:|---:|---|
| 20% NAV one instrument | 20% | AAPL ~15.23%, GLD ~15.26% | PASS |
| 100% NAV whole book | 100% | Gross 30.49% NAV | PASS |
| 2x leverage | 2.0 | 0.3049x | PASS |
| 25% drawdown | 25% | 6.687% | PASS |
| 5% day loss | 5% | No current day-loss field; `net` is not day-loss | **NOT TESTABLE / NOT ASSERTED** |
| 6 positions | 6 | 2 open | PASS |
| 20 trades/day | 20 | 0 | PASS |
| 20% NAV one order | 20% | Largest 152,374.02 IDR (~15.51% approval NAV) | PASS |

## Promotion / Proof Gaps (snapshot-observable only)
- `orderPctOfNav` omitted on reduceOnly exits: **observable** (11/11).
- On-order promotion proof, demoted-but-pass records, orderless ledger entries: **not observable in snapshot** (no explicit proof/ledger fields; promotions/demotions arrays present but insufficient to assert these gaps).

## Baseline Comparison (gen 1795716129985)
- Baseline: 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest `ord_mw0eheuq001` 152,374.02 IDR ~15.51% approval NAV, 11/11 reduceOnly exits omit `orderPctOfNav`, proof gaps unchanged.
- **Material change:** `generatedAt` advanced to 1795716729960 (+600,010 ms). Compliance metrics unchanged; promotions log appended routine QA re-promotion records (no new refusals/demotions).