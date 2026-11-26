# Standing compliance patrol — 2026-11-27 00:42 (office clock)

**Verdict: CLEAR (notes).** No change to verified baseline; snapshot gen 1795711329965.

- **Refusals/orders:** 0 refusals (`refusalCount` 0). 28 orders/28 fills, all `filled`, all with `riskApproval`, empty `warnings`. 0 trades today (`risk.tradesToday` 0); 5 decisions skipped.
- **Exposure/positions:** 2 positions, ~15.23% NAV each (AAPL buy ≈142,113.82 IDR; GLD sell ≈142,395.23 IDR). Gross 284,509.04 IDR (30.49% NAV), leverage 0.3049x, drawdown 6.687%. Within 20%/instrument, 100% gross, 2x leverage, 25% drawdown, 6 positions.
- **Order sizing:** Largest single order `ord_mw0eheuq001` GLD buy `reduceOnly` 152,374.02 IDR ≈16.33% NAV (<20%). Separate small GLD sell `ord_mwu2xtwj001` 5,070.14 IDR (0.54% NAV) — different orders. 11 `reduceOnly` exits filled, all omit `orderPctOfNav` (expected for exits).
- **Promotion/risk-approval evidence:** 2/28 orders carry `backingStrategy`; 16/17 risk-opening orders lack on-order promotion proof. Six demoted strategy records show nested `validation.refused` while `validation.result` reads `pass` — evidence inconsistency to monitor.
- **Ledger/timestamps:** Baseline ledger 50 promotions + 2 demotions, all orderless. Latest order `createdAt` remains 1795487567779; timestamp-only re-stamps observed ~10 min cadence.
- **5% max day loss NOT TESTABLE / NOT ASSERTED:** `maxDailyLossPct` is 0.05 but no current day-loss field exists (only per-order historical `dailyChangePct`). `net` (−281.41 IDR) is not a day-loss figure.
- **Risk-reducing:** `reduceOnly` exits present and filled; no evidence risk-reducing orders blocked.
- **Boundaries:** Live trading OFF, real capital OFF, external publishing OFF; not a licensed broker/adviser.

*Limits checked: 20% NAV one instrument/order, 100% NAV whole book, 2x leverage, 25% drawdown, 5% max day loss (untestable), 6 positions, 20 trades/day.*