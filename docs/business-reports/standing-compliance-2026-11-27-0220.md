# Standing Compliance Patrol — 2026-11-27 02:20

**Verdict: WATCH** — No hard-limit breach observed; standing proof gaps persist (reduce-only exits omit `orderPctOfNav`; promotion/demotion proof inconsistencies observable in snapshot).

## Snapshot
- `generatedAt`: 1795714329996 (2026-11-27)
- `tradesToday`: 0 | `refusalCount`: 0 | `refusals`: [] | `killSwitch`: false
- Positions: 2 — AAPL buy 142,113.82 IDR (15.23% NAV), GLD sell 142,395.23 IDR (15.26% NAV)
- Gross: 284,509.04 IDR = **30.49% NAV** (NAV 933,129.87) | Leverage: **0.3049x** | Drawdown: **6.687%**

## Order Compliance
- Orders: **28 filled**, all with `riskApproval` (28 approvals / 0 refusals observed).
- Largest order: `ord_mw0eheuq001` GLD buy reduceOnly, notional 152,374.02 IDR; measured NAV 982,240.37 => **15.51% of measured NAV** (< 20% order limit).
- Reduce-only exits: **11/11 filled** with `reduceOnly: true`; none include `orderPctOfNav` in `riskApproval.measured`. Non-reduce-only orders include `orderPctOfNav`.

## Hard Limits (code-enforced)
| Limit | Observed | Status |
|---|---:|---|
| 20% NAV one instrument | AAPL 15.23%, GLD 15.26% | PASS |
| 100% NAV whole book | 30.49% | PASS |
| 2x leverage | 0.3049x | PASS |
| 25% drawdown | 6.687% | PASS |
| 5% day loss | no current day-loss field (`account.net` cumulative, not day-loss) | **NOT TESTABLE/NOT ASSERTED** |
| 6 positions | 2 | PASS |
| 20 trades/day | 0 | PASS |
| 20% NAV one order | largest 15.51% measured NAV | PASS |

## Proof Gaps (snapshot-observable only)
- **Reduce-only `orderPctOfNav` omission:** 11/11 reduce-only exits lack `orderPctOfNav`.
- **On-order promotion proof:** mixed; some orders carry `backingStrategy`/`strategyPromotedAt`, others do not — full attribution not observable from snapshot alone.
- **Demoted-but-pass records:** observable (e.g., `XOM-trend-fast10-slow30` validation pass but demoted; `CL-mean_reversion-entry1-period10` pass then demoted with OOS-trades failure note).
- **Orderless ledger entries:** not observable in snapshot.

## Baseline Comparison (gen 1795713729967)
- Baseline: 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest `ord_mw0eheuq001` 152,374.02 IDR ~15.51% measured NAV, 11/11 reduceOnly exits omitted `orderPctOfNav`, proof gaps unchanged.
- Current: **no material change**. Same counts/limits posture (28 approvals, 0 refusals, 0 tradesToday, gross 30.49%, dd 6.687%, killSwitch false, 2 positions, 0.3049x leverage). Largest order same notional/measured %. Proof gaps unchanged.