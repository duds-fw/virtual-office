# Standing Compliance Patrol — 2026-11-27 03:20

**Verdict: CLEAR** — No hard-limit breach, refusal, or kill-switch activation observed.

## Snapshot
- `generatedAt`: 1795717929973 (2026-11-27)
- `tradesToday`: 0 | `refusalCount`: 0 | `refusals`: [] | `killSwitch`: false
- Positions: 2 (AAPL buy, GLD sell) | Gross: 284,509.04 IDR (30.49% NAV) | Leverage: 0.3049x | Drawdown: 6.687%

## Order Compliance
- Orders: 28 total, 28 with `riskApproval`, 0 refusals. Largest: `ord_mw0eheuq001` GLD buy reduceOnly 152,374.02 IDR (16.33% current NAV; 15.51% approval NAV) — within 20% NAV order limit.
- Reduce-only exits: 11/11 filled; all omit `orderPctOfNav` in `riskApproval.measured`.

## Hard Limits (code-enforced)
| Limit | Observed | Status |
|---|---:|---|
| 20% NAV one instrument | max ~15.26% NAV | PASS |
| 100% NAV whole book | 30.49% | PASS |
| 2x leverage | 0.3049x | PASS |
| 25% drawdown | 6.687% | PASS |
| 5% day loss | no current day-loss field; `net` is not day-loss | **NOT TESTABLE/NOT ASSERTED** |
| 6 positions | 2 | PASS |
| 20 trades/day | 0 | PASS |
| 20% NAV one order | 16.33% current / 15.51% approval NAV | PASS |

## Proof Gaps (snapshot-observable)
- `orderPctOfNav` omitted on 11/11 reduceOnly exits: **observable**.
- On-order promotion proof: mixed/partial in snapshot — **partially observable**.
- Demoted-but-pass records: **observable** in strategy records.
- Orderless ledger entries: **not observable in snapshot**.

## Baseline Comparison (gen 1795717329988)
Baseline: 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest `ord_mw0eheuq001` 152,374.02 IDR ~15.51% approval NAV, 11/11 reduceOnly exits omit `orderPctOfNav`, proof gaps unchanged. **No material change**; only `generatedAt` advanced to 1795717929973.
