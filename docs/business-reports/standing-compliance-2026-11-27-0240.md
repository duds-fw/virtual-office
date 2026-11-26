# Standing Compliance Patrol — 2026-11-27 02:40 (task_elx8sh)

## Verdict
**CLEAR** — `refusalCount=0`, `killSwitch=false`, `tradesToday=0/20`; observed exposures/orders within enforced hard limits.

## Snapshot
- `generatedAt`: `1795715529980` (2026-11-27)
- `tradesToday`: `0` | `refusals`: `0` (`refusals=[]`) | `killSwitch`: `false`
- Positions: `2` (AAPL buy 142,113.82 IDR; GLD sell 142,395.23 IDR)
- Gross/NAV: `284,509.04 / 933,129.87 = 30.49%` | Leverage: `0.3049x` | Drawdown: `6.687%`
- Account: NAV `933,129.87`, cash `933,411.28`, net `-281.41` IDR (not day-loss)

## Order Compliance
- Approvals/refusals: `28/28` orders carry `riskApproval`; `0` refusals recorded.
- Largest order: `ord_mw0eheuq001` GLD buy `reduceOnly=true`, notional `152,374.02 IDR` (~`15.51%` of approval-time NAV `982,240.37`; ~`16.33%` of current NAV) — under 20% NAV/order limit.
- Risk-reducing exits: `11/11` `reduceOnly=true` orders present; all filled. `orderPctOfNav` omitted on all 11 reduceOnly exits (17/28 orders have `orderPctOfNav`).

## Hard Limits Check (code-enforced)
| Limit | Value/Cap | Status |
|---|---:|---|
| 20% NAV one instrument | max position 15.26% NAV | PASS |
| 100% NAV whole book | gross 30.49% NAV | PASS |
| 2x leverage | 0.3049x | PASS |
| 25% drawdown | 6.687% | PASS |
| 5% day loss | no current day-loss field; `net` is not day-loss | **NOT TESTABLE/NOT ASSERTED** |
| 6 positions | 2 | PASS |
| 20 trades/day | 0 | PASS |
| 20% NAV one order | largest 152,374.02 IDR (~15.51% approval NAV) | PASS |

## Promotion/Proof Gaps (snapshot-observable)
- `orderPctOfNav` omitted on 11/11 reduceOnly exits: **observable/present**.
- On-order promotion proof: some orders include `backingStrategy`/`strategyId+strategyPromotedAt` (e.g., ord_mwu2xtwj001, ord_mwn41qbt001); not uniformly present — **partially observable**.
- Demoted-but-pass records / orderless ledger entries: **not observable in snapshot** (no explicit fields).

## Baseline Comparison
Baseline: gen `1795714929991`, 28/28 approvals, 0 refusals, 0 tradesToday, gross 30.49% NAV, dd 6.687%, largest `ord_mw0eheuq001` 152,374.02 IDR ~15.51% approval NAV, 11/11 reduceOnly exits omitting `orderPctOfNav`, proof gaps unchanged.
**Change:** snapshot newer (`+599,989ms`); no material compliance change — same counts/exposure profile, same largest-order and proof-gap pattern.