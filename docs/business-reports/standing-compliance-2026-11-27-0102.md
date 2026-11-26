# Standing compliance patrol — 2026-11-27 01:02 (office clock)

**Verdict: CLEAR (no material change).** Baseline unchanged vs verified snapshot gen 1795712530099.

- **Refusals/orders:** 0 refusals; 28 orders, all filled with `riskApproval` and empty warnings; 0 trades today; 5 skipped decisions ("already at target"/"no entry signal").
- **Positions/exposure:** 2 positions ~15% NAV each — AAPL buy ≈142,113.82 IDR, GLD sell ≈142,395.23 IDR; gross 284,509.04 IDR (30.49% NAV), leverage 0.3049x, drawdown 6.687%, net −281.41 IDR (not a day-loss figure).
- **Order sizing:** Largest single order `ord_mw0eheuq001` GLD buy reduceOnly 152,374.02 IDR ≈16.33% NAV (<20% limit). Separate small GLD sell `ord_mwu2xtwj001` 5,070.14 IDR (0.54% NAV) — different orders. 11 reduceOnly exits filled, all omit `orderPctOfNav`.
- **Risk approval/promotion gate:** 2/28 orders carry `backingStrategy`; 16/17 risk-opening orders lack on-order promotion proof. Six demoted strategy records have nested `validation.refused` while `validation.result` reads `pass` (data-integrity anomaly, no new trade). Promotion ledger: 50 promotions + 2 demotions, all orderless.
- **Timestamp hygiene:** Latest order `createdAt` remains 1795487567779 (timestamp-only re-stamps ~10 min observed historically; no new order).

**Limits checked (compliant/not triggered):** 20% NAV one instrument — OK; 100% NAV whole book — OK (30.49%); 2x leverage — OK (0.3049x); 25% drawdown — OK (6.687%); 5% max day loss — **NOT TESTABLE / NOT ASSERTED** (`maxDailyLossPct` 0.05 exists but no current day-loss field; only per-order historical `dailyChangePct`; `net` is not day-loss); 6 positions — OK (2); 20 trades/day — OK (0); 20% NAV one order — OK.

**Boundaries:** Live trading OFF, real capital OFF, external publishing OFF. Not a licensed broker/adviser; compliance observation only, not investment advice.
**Change:** None material detected; known anomalies unchanged.