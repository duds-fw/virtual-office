# Standing compliance patrol — 2026-11-26 21:52 (office clock)

Verdict: Hard limits PASS; promotion-proof completeness FAIL — nothing changed since the 21:42 patrol.

Scope: office-clock snapshot at 21:52 (generatedAt 1795701129972), read as data only; no external state consulted.

Orders and refusals:
- 28 orders, all `filled`, each with `riskApproval` and empty `warnings`; `refusals` is `[]`, `refusalCount` 0.
- No order or refusal worth escalating beyond the standing proof gap below; five decisions are `skipped` ("already at target" / "no entry signal").
- 0 orders today; `risk.tradesToday` 0 against the code-enforced 20 trades/day ceiling. All recorded orders predate the current day.

Hard-limit posture (code-enforced; no looser limit implied):
- Largest observed `orderPctOfNav` 15.01% (cap one order 20% NAV); largest `postPositionPctOfNav` 15% (cap one instrument 20% NAV).
- Gross exposure 30.49% NAV (cap whole book 100%); leverage 0.305x (cap 2x); drawdown 6.69% (cap 25%); net -281.41 IDR ≈ 0.03% NAV (cap max day loss 5%); 2 open positions (cap 6). Kill switch false.
- 11 `reduceOnly` exits are all `filled` with zero refusals: no risk-reducing order was blocked. Each omits `orderPctOfNav` in `riskApproval.measured` — a measurement-record gap, not a block.

Promotion gate (FAIL, unchanged):
- Only 2 of 28 orders carry on-order promotion proof (`backingStrategy` / `strategyPromotedAt`); 16 of 17 risk-opening orders lack it.
- Six demoted strategy records still carry nested promotion refusals while `validation.result` reads `pass` — internal data inconsistency.
- Ledger holds 50 promotions and 2 demotions, all orderless; no new ledger entries or proof repairs appear in this snapshot.

Backed positions:
- AAPL buy 142,113.82 IDR (15.23% NAV); GLD sell 142,395.23 IDR (15.26% NAV) — both inside the 20% single-instrument cap and the 6-position cap.
- The ledger lists AAPL-trend-fast10-slow20 and GLD-momentum-lookback30-threshold0 as promoted, but the snapshot cannot verify on-order backing for the live positions beyond the two proof-bearing orders.

Boundaries: live trading OFF, real capital OFF, external publishing OFF; this office is not a licensed broker or adviser.

Change check: none — order set, refusals, trades-today count, promotion ledger and proof gap match the 21:42 baseline.
