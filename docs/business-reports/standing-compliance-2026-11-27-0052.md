# Standing compliance patrol — 2026-11-27 00:52 (office clock)
**Verdict: CLEAR (no material change).** Snapshot gen 1795711929939 reviewed; no new refusals, no limit breach observed.

## Snapshot checks
- **Refusals/orders:** 0 refusals (`refusalCount=0`); 28 orders, all `filled`, all carry `riskApproval` with empty `warnings`; `tradesToday=0`; 5 decisions all `skipped`.
- **Positions/exposure:** 2 open positions (~15% NAV each): AAPL buy ≈142,113.82 IDR, GLD sell ≈142,395.23 IDR. Gross 284,509.04 IDR (30.49% NAV), net −281.41 IDR (not day-loss), leverage 0.3049x, drawdown 6.687%.
- **Order sizing:** Largest single order `ord_mw0eheuq001` GLD buy `reduceOnly` 152,374.02 IDR ≈16.33% NAV (<20%). Separate small GLD sell `ord_mwu2xtwj001` 5,070.14 IDR (0.54% NAV) — different orders. 11 `reduceOnly` exits filled, all omit `orderPctOfNav`.
- **Risk approval/gates:** Risk-reducing exits present and not blocked. Promotion gate: 2/28 orders carry `backingStrategy`; 16/17 risk-opening lack on-order promotion proof. Six demoted strategy records have nested `validation.refused` while `validation.result` reads `pass`. Ledger: 50 promotions + 2 demotions, all orderless. Latest order `createdAt` remains 1795487567779 (timestamp-only re-stamps ~10 min).

## Limits (observed vs configured)
| Limit | Config | Observed | Status |
|---|---:|---:|---|
| One instrument | 20% NAV | ~15.23%/15.26% positions; largest order ≈16.33% NAV | OK |
| Whole book | 100% NAV | 30.49% gross | OK |
| Leverage | 2x | 0.3049x | OK |
| Drawdown | 25% | 6.687% | OK |
| Max day loss | 5% | **NOT TESTABLE / NOT ASSERTED** — no current day-loss field (only per-order historical `dailyChangePct`); `net` is not a day-loss figure | UNVERIFIED |
| Open positions | 6 | 2 | OK |
| Trades/day | 20 | 0 | OK |
| One order | 20% NAV | largest ≈16.33% NAV | OK |

## Boundaries / notes
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; not a licensed broker/adviser.
- No material change from verified baseline. Monitoring only; no enforcement action taken.