# Standing Compliance Patrol — 2026-11-27 03:40

## Verdict
**CLEAR** — No refusals, kill switch off, all observable exposures/orders within hard limits; no material change from baseline.

## Snapshot
- `generatedAt`: 1795719129978 (2026-11-27)
- `tradesToday`: 0 | `refusals`: 0 (`refusalCount` 0) | `killSwitch`: false
- Positions: 2 (AAPL buy 142,113.82 IDR, GLD sell 142,395.23 IDR)
- Gross: 284,509.04 IDR = **30.49% NAV** | Leverage: **0.3049x** | Drawdown: **6.687%** | NAV: 933,129.87 IDR

## Order Compliance
- Approvals/refusals (observable in `orders`): **28 approvals / 0 refusals**; all 28 filled with `riskApproval`.
- Largest order notional: `ord_mw0eheuq001` GLD buy, `reduceOnly: true`, 152,374.02 IDR vs approval NAV 982,240.37 IDR = **15.51%** (< 20% order limit).
- Risk-reducing exits: **11/11 reduceOnly exits filled**; all omit `measured.orderPctOfNav` (observable gap, unchanged).

## Hard Limits (code-enforced)
| Limit | Value | Observed | Status |
|---|---:|---:|---|
| 20% NAV one instrument | 20% | AAPL 15.23%, GLD 15.26% | PASS |
| 100% NAV whole book | 100% | 30.49% gross | PASS |
| 2x leverage | 2.0 | 0.3049x | PASS |
| 25% drawdown | 25% | 6.687% | PASS |
| 5% day loss | 5% | no current day-loss field; `net` is not day-loss | **NOT TESTABLE/NOT ASSERTED** |
| 6 positions | 6 | 2 | PASS |
| 20 trades/day | 20 | 0 | PASS |
| 20% NAV one order | 20% | max 15.51% | PASS |

## Promotion/Proof Gaps (snapshot-observable only)
- `orderPctOfNav` omitted on 11/11 reduceOnly exits: **observable**.
- On-order promotion proof: some orders carry `backingStrategy/strategyId/strategyPromotedAt`; completeness not fully verifiable from snapshot alone.
- Demoted-but-pass-validation records: **observable** (e.g., `XOM-trend-fast10-slow30`, `CL-mean_reversion-entry1-period10`, `XOM-trend-fast15-slow20` have `validation.result: pass` with demotion/refusal notes).
- Orderless ledger entries: **not observable in snapshot**.

## Baseline Comparison (gen 1795718529951)
Baseline: 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest `ord_mw0eheuq001` GLD buy reduceOnly 152,374.02 IDR ~15.51% approval NAV, 11/11 reduceOnly exits omitting `orderPctOfNav`, proof gaps unchanged.  
**Material change:** none; snapshot is newer (+600,027 ms) with same compliance posture.