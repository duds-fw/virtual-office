# Standing compliance patrol — 2026-11-26 20:22 (office clock)

Verdict: PASS on all code-enforced hard limits; FAIL on promotion-proof completeness — unchanged from the 20:12 patrol, with no trading breach.

## Orders and refusals
- Snapshot generated 20:22:09 office clock; 28 orders, all `filled`, each with `riskApproval` — no new order since 20:12 (newest: `ord_mwu2xtwj001`).
- `refusals: []`, `refusalCount: 0` — nothing worth noting. `risk.tradesToday: 0` vs cap 20/day.
- 11 `reduceOnly` exits were filled, none blocked (e.g. `ord_mwq1q9c9009`, orphan exit on an unpromoted IWM strategy): risk-reducing orders are never refused.
- Largest `orderPctOfNav` ≈ 15.01% < one-order 20% NAV cap; no notable new risk-opening order.

## Hard-limit posture (code-enforced only)
- One instrument ≤20% NAV: AAPL 15.2%, GLD 15.3% — PASS.
- Whole book ≤100% NAV and leverage ≤2x: gross 284,509 IDR / NAV 933,130 IDR = 30.5%, leverage 0.305 — PASS.
- Drawdown 6.69% ≤25%; net −281 IDR ≈ −0.03% of NAV vs 5% max day loss — PASS.
- 2 open positions ≤6; kill switch off — PASS.

## Promotion gate and proof
- Both positions are backed by `promoted` strategies (AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0) — gate itself PASS.
- Proof gap unchanged: 16 of 17 risk-opening orders lack on-order `backingStrategy` proof; only `ord_mwu2xtwj001` carries it — FAIL.
- All 11 `reduceOnly` exits omit `orderPctOfNav` — incomplete measurement, not a limit breach.
- Data inconsistency unchanged: six demoted strategy records carry nested promotion `refused` entries stamped 20:22:09 while `validation.result` reads `pass`; trust the refusal/demotion.
- Promotion ledger entries stamped 20:22:09 for AAPL-trend, IWM-mean-reversion and GLD-momentum-02 have no following order; one snapshot cannot say if they are new since 20:12.

## Change assessment and boundaries
- From this snapshot only: no observed change in orders, refusals, trades today, exposure or hard-limit posture; the 20:12 promotion-proof gap and inconsistency persist.
- Live trading OFF, real capital OFF, external publishing OFF; not a licensed broker/adviser.
