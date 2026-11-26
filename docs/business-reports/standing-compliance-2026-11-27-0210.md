# Standing Compliance Patrol — 2026-11-27 02:10

**Verdict: WATCH** — No hard-limit breach observed in snapshot; standing proof gaps remain (reduce-only exits omit `orderPctOfNav`; promotion/demotion proof inconsistencies observable).

## Snapshot
- `generatedAt`: 1795713729967 (2026-11-27)
- `tradesToday`: 0 | `refusalCount`: 0 | `refusals`: [] | `killSwitch`: false
- Positions: 2 (AAPL buy 142,113.82 IDR; GLD sell 142,395.23 IDR)
- Gross: 284,509.04 IDR = **30.49% NAV** (NAV 933,129.87) | Leverage: **0.3049x** | Drawdown: **6.687%**

## Order Compliance
- Orders in snapshot: **28 filled**, all carry `riskApproval` (28 approvals / 0 refusals observed).
- Largest order: `ord_mw0eheuq001` GLD buy reduceOnly, notional 152,374.02 IDR; measured NAV 982,240.37 => **15.51% of measured NAV** (< 20% order limit). Baseline cited ~16.33% NAV for same order.
- Reduce-only exits: **11/11 filled** with `reduceOnly: true`; none include `orderPctOfNav` in `riskApproval.measured` (observable omission). Non-reduce orders include `orderPctOfNav`.

## Hard Limits (code-enforced)
| Limit | Value | Status |
|---|---:|---|
| 20% NAV one instrument | max position ~15.25% NAV | PASS |
| 100% NAV whole book | 30.49% | PASS |
| 2x leverage | 0.3049x | PASS |
| 25% drawdown | 6.687% | PASS |
| 5% day loss | no current day-loss field (`account.net` is cumulative, not day-loss) | **NOT TESTABLE/NOT ASSERTED** |
| 6 positions | 2 | PASS |
| 20 trades/day | 0 | PASS |
| 20% NAV one order | largest 15.51% measured NAV | PASS |

## Proof Gaps (snapshot-observable only)
- **Reduce-only `orderPctOfNav` omission:** 11/11 reduce-only exits filled without `orderPctOfNav`.
- **On-order promotion proof:** mixed; some orders include `backingStrategy`/`strategyPromotedAt`, others do not. Not fully attributable from snapshot alone.
- **Demoted-but-pass records:** observable (e.g., `XOM-trend-fast10-slow30` validation pass but demoted; `CL-mean_reversion-entry1-period10` pass then demoted with OOS-trades failure note).
- **Orderless ledger entries:** not observable in snapshot.

## Baseline Comparison (gen 1795712530099)
- Prior: 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest `ord_mw0eheuq001` 152,374.02 IDR ~16.33% NAV, 11/11 reduceOnly exits omitted `orderPctOfNav`, proof gaps unchanged.
- Current: **no material risk change**. Same counts/limits posture (28 approvals, 0 refusals, 0 tradesToday, gross 30.49%, dd 6.687%, killSwitch false). Largest-order pct differs only by denominator cited (15.51% of measured NAV vs baseline ~16.33% NAV); same order/notional. Proof gaps remain unchanged.