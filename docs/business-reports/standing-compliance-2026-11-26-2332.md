# Standing compliance patrol — 2026-11-26 23:32 (office clock)

VERDICT: Hard-limit posture PASS, promotion-proof gate FAIL — nothing material changed since 23:22.

## Scope / boundaries
- Data source: snapshot only (`/home/stocks/state/business-snapshot.json`, generatedAt 1795707129958); no code, tests or git consulted.
- Live trading OFF, real capital OFF, external publishing OFF; not a licensed broker/adviser.

## Orders, refusals, trades today
- 28 orders, all `filled` with 28 matching fills; every order carries `riskApproval` with empty `warnings`; 0 refusals (`refusalCount: 0`).
- 0 trades today vs 20/day cap; all five decisions `skipped` ("already at target" / "no entry signal"). No order or refusal warrants escalation beyond the proof gap below.
- Latest order remains `ord_mwu2xtwj001` (GLD sell, createdAt 1795487567779, 5,070.14 IDR = 0.54% of NAV) — distinct from the largest order.
- Largest single order `ord_mw0eheuq001` (GLD buy, reduceOnly exit, 152,374.02 IDR ≈ 16.33% of NAV) — under the 20% per-order cap.
- No new orders, fills, refusals or decisions versus the 23:22 baseline; generatedAt advanced while latest order createdAt did not — timestamp-only re-stamp consistent with the ~10-minute cycle verified at 23:22.

## Risk limits (code-enforced values, never looser)
- One instrument ≤20% NAV, whole book ≤100% NAV, leverage ≤2x, drawdown ≤25%, at most 6 positions, 20 trades/day, one order ≤20% NAV.
- NAV 933,129.87 IDR; gross 284,509.04 (30.49%); leverage 0.30x; drawdown 6.69%; 2 open positions (AAPL 15.23%, GLD 15.26%) — all under cap.
- Max day loss 5% is configured (`maxDailyLossPct: 0.05`) but NOT TESTABLE / not asserted: no current day-loss field exists, only historical per-order `dailyChangePct` snapshots. `net` (-281.41 IDR) is not a day-loss figure.

## Promotion gate — FAIL (unchanged)
- 16 of 17 risk-opening orders still lack on-order promotion proof; only 2 of 28 orders carry it, one of those being a reduceOnly exit.
- Six demoted strategy records still carry nested `validation.refused` while `validation.result` reads `pass` — data inconsistency (e.g. XOM buy `ord_mw1i3kdg001` on demoted `XOM-trend-fast10-slow30`, OOS Sharpe 0.31).
- Ledger holds 50 promotions + 2 demotions, all orderless; no ledger linkage closes the proof gap.
- All 11 reduceOnly exits filled with empty warnings (never blocked), but all 11 omit `orderPctOfNav` — metrics completeness gap.

## Change summary
- From the snapshot only: no change in orders, refusals, risk posture, positions or promotion state since 23:22; only generatedAt/updatedAt stamps moved.
- Standing result remains: hard-limit posture PASS, promotion-proof completeness FAIL.
