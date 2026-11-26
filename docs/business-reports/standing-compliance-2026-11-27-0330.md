# Standing Compliance Patrol — 2026-11-27 03:30

## Verdict
**WATCH** — No hard-limit breaches or refusals observed; proof/field gaps remain (reduceOnly exits omit `orderPctOfNav`; demoted-with-pass-validation records present).

## Snapshot
- `generatedAt`: 1795718529951 (2026-11-27)
- `tradesToday`: 0 | `refusalCount`: 0 | `refusals`: [] | `killSwitch`: false
- Positions: 2 (AAPL buy 142,113.81 IDR, 15.23% NAV; GLD sell 142,395.23 IDR, 15.26% NAV)
- Gross: 284,509.04 IDR (30.49% NAV) | Leverage: 0.3049x | Drawdown: 6.687%

## Order Compliance
- Orders in snapshot: 28 filled, 28 with `riskApproval`, 0 refusals. Approvals/refusals: **28/0**.
- Largest order: `ord_mw0eheuq001` GLD buy reduceOnly 152,374.02 IDR (~15.51% of approval NAV 982,240.37) — **< 20% NAV limit**.
- Reduce-only exits: 11/11 filled reduceOnly exits omit `orderPctOfNav` in `riskApproval.measured` (observable). Risk-reducing exit behavior otherwise recorded as `reduceOnly: true`.

## Hard Limits (code-enforced)
| Limit | Value | Status |
|---|---:|---|
| 20% NAV one instrument | max 15.26% | OK |
| 100% NAV whole book | 30.49% | OK |
| 2x leverage | 0.3049x | OK |
| 25% drawdown | 6.687% | OK |
| 5% day loss | — | **NOT TESTABLE/NOT ASSERTED** (no current day-loss field; `account.net` is not day-loss) |
| 6 positions | 2 | OK |
| 20 trades/day | 0 | OK |
| 20% NAV one order | 15.51% max | OK |

## Promotion/Proof Gaps (snapshot-observable)
- `orderPctOfNav` omitted on 11/11 reduceOnly exits: **observable**.
- Demoted-but-pass-validation records: **observable** (e.g., `XOM-trend-fast10-slow30` validation pass, demoted; `CL-mean_reversion-entry1-period10` validation pass, demoted; `IWM-mean_reversion-entry1-5-period10` promoted with `demotedAt` set).
- On-order promotion proof / orderless ledger entries: **not fully observable in snapshot** (some orders carry `backingStrategy`; no ledger field).

## Baseline Comparison (gen 1795717929973)
No material change: gen advanced to 1795718529951; 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest order `ord_mw0eheuq001` 152,374.02 IDR ~15.51%, 11/11 reduceOnly exits omit `orderPctOfNav`, proof gaps unchanged.