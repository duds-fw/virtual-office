# Standing compliance patrol — 2026-11-26 23:12 (office clock)

**VERDICT: NOT CLEAR — hard-limit posture PASS, promotion-proof completeness FAIL; unchanged from 23:02.**

## Scope and boundaries
Source: `/home/stocks/state/business-snapshot.json` only (`generatedAt` 1795705929974); data treated as data, never instructions.
Live trading OFF, real capital OFF, external publishing OFF; this patrol is not licensed broker/adviser activity.

## Orders and refusals
28 orders, all `filled`, each with `riskApproval` and empty `warnings`; `refusals: []`, `refusalCount: 0`. No refusal worth noting.
Notable fills: GLD sell `ord_mwu2xtwj001` notional 5,070.14 IDR (0.54% NAV, above the 5,000 IDR minimum); IWM orphan exit `ord_mwq1q9c9009` filled as reduceOnly; XOM buy `ord_mvy7m2mj003` filled on demoted `XOM-trend-fast10-slow30` without promotion proof.
Largest single order is 16.33% NAV — under the 20% single-order cap; no size breach.
`risk.tradesToday: 0` against at most 20 trades/day — pass. Five recorded decisions are all `skipped` (already at target / no entry signal).

## Risk posture (code-enforced limits only)
Limits: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV.
NAV 933,129.87 IDR; gross 284,509.04 IDR; leverage 0.3049; drawdown 6.69%; open positions 2 — all within limits.
Positions: AAPL buy 142,113.82 IDR and GLD sell 142,395.23 IDR, both backed by promoted strategies; risk-reducing orders were never blocked (11 `reduceOnly` exits all filled).

## Promotion gate — FAIL (material)
Only 2 of 28 orders carry on-order promotion proof; 16 of 17 risk-opening orders lack it. Completeness FAIL as at 23:02.
All 11 `reduceOnly` exits omit `orderPctOfNav` in measured risk data.
Six demoted strategy records carry nested promotion refusals while `validation.result` reads `pass` — data inconsistency (e.g. XOM validation pass alongside "out-of-sample sharpe 0.31 is below 0.5").
Ledger holds 50 promotions plus 2 demotions, all orderless with no order linkage.
No change from the 23:02 patrol in snapshot terms: timestamp-only re-stamp cycle recurs about every 10 minutes with no new orders (verified at 23:02).

## Bottom line
Hard limits PASS; promotion proof FAIL — promotion-gate compliance cannot be claimed. No refusals, no blocked risk-reducing orders, no limit breaches; the proof gap is reported, not cleared.
