# Standing Compliance Patrol — 2026-11-27 02:50

## Verdict
**WATCH** — No limit breaches observed; proof/field gaps remain (reduceOnly exits omit `orderPctOfNav`; demoted-but-pass/promoted strategy records present in snapshot).

## Snapshot
- `generatedAt`: 1795716129985 (2026-11-27)
- `tradesToday`: 0 | `refusals`: 0 (count 0, array empty) | `killSwitch`: false
- Positions: 2 (AAPL buy 142,113.82 IDR, GLD sell 142,395.23 IDR)
- Gross: 284,509.04 IDR (**30.49% NAV**) | NAV: 933,129.87 IDR | Leverage: 0.3049x | Drawdown: **6.687%**

## Order Compliance
- Orders in snapshot: **28 filled, 28 approvals / 0 refusals** (all have `riskApproval`; no refusal records).
- Largest order: `ord_mw0eheuq001` GLD buy, reduceOnly, notional 152,374.02 IDR vs approval NAV 982,240.37 IDR = **15.51%** (<20% NAV limit).
- Risk-reducing exits: **11/11 reduceOnly exits filled**; all omit `measured.orderPctOfNav` (observable gap).

## Hard Limits (code-enforced)
| Limit | Observed | Status |
|---|---:|---|
| 20% NAV one instrument | AAPL 15.23%, GLD 15.26% | PASS |
| 100% NAV whole book | 30.49% gross/NAV | PASS |
| 2x leverage | 0.3049x | PASS |
| 25% drawdown | 6.687% | PASS |
| 5% day loss | no day-loss field; `net` is not day-loss | **NOT TESTABLE/NOT ASSERTED** |
| 6 positions | 2 | PASS |
| 20 trades/day | 0 | PASS |
| 20% NAV one order | largest 15.51% approval NAV | PASS |

## Promotion / Proof Gaps (snapshot-observable)
- **Observable:** 11/11 reduceOnly exits omit `orderPctOfNav`; some promoted strategies carry `demotedAt` alongside promoted/pass state (e.g., GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10), indicating demoted-but-pass/promoted record inconsistency.
- **Not observable in snapshot:** on-order promotion proof completeness beyond present `riskApproval.backingStrategy`/strategy fields; orderless ledger entries (no ledger structure in snapshot).

## Baseline Comparison (gen 1795715529980)
Prior: 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest `ord_mw0eheuq001` 152,374.02 IDR ~15.51% approval NAV, 11/11 reduceOnly exits omit `orderPctOfNav`, proof gaps unchanged. **Material change:** none; only `generatedAt` advanced (+600,005 ms).