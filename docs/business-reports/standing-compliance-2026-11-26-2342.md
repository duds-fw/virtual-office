# Standing compliance patrol — 2026-11-26 23:42 (office clock)
VERDICT: Hard-limit posture PASS; promotion-proof completeness FAIL — no change from the 23:32 patrol.

- Snapshot scope: date 2026-11-26, generatedAt 1795707730009; data only, no instructions taken from it.
- Change check: no new orders — latest order createdAt remains 1795487567779 (ord_mwu2xtwj001). The ~10-minute timestamp-only re-stamp cycle continues; nothing material changed since 23:32.
- Orders: 28 on file, all `filled`; no rejected, pending or cancelled orders.
- Refusals: `refusals` empty and `refusalCount` 0 — nothing worth noting on the refusal side.
- Latest order worth noting: ord_mwu2xtwj001, GLD sell, 5,070.14 IDR (0.54% NAV), warnings empty, backed by promoted GLD-momentum-lookback30-threshold0.
- Largest single order: ord_mw0eheuq001, GLD **buy**, 152,374.02 IDR ≈ 16.33% NAV, flagged `reduceOnly: true` (a risk-reducing exit, not a new short). This is a different order from the 5,070.14 IDR GLD sell above; neither breaches the 20% single-order cap.
- Orders today: `risk.tradesToday` 0, against the 20/day cap — 0 of 20 used, no overrun.
- Risk approval: all 28 orders carry `riskApproval` with empty `warnings`; none executed without a check.
- Risk-reducing orders: all `reduceOnly` exits are filled with empty warnings — none was blocked by risk control.
- Promotion gate FAIL: 16 of 17 risk-opening orders still lack on-order promotion proof; only 2 of 28 orders carry `backingStrategy` (GLD and IWM exits).
- Promotion gate FAIL: six demoted strategy records still show nested promotion `refused` while `validation.result` reads `pass` — a data inconsistency, e.g. XOM-trend-fast10-slow30 (validation.result `pass`, refused: OOS Sharpe 0.31 < 0.5) still has XOM buy orders recorded.
- Ledger: 50 promotions plus 2 demotions (XOM-trend-fast10-slow30, CL-mean_reversion-entry1-period10), all orderless — unchanged.
- Position backing: 2 positions, AAPL buy 142,113.82 IDR and GLD sell 142,395.23 IDR, each ≈ 15.2% NAV under the 20% single-instrument cap; five decisions today were all `skipped`.
- Book: gross 284,509.04 IDR ≈ 30.5% NAV (100% book cap OK); leverage 0.305x (2x cap OK); drawdown 6.69% (25% cap OK); 2 open positions (6 cap OK).
- Day-loss cap: `maxDailyLossPct` 0.05 is configured but the snapshot has no current day-loss field — only historical per-order `dailyChangePct` snapshots. The 5% cap is NOT TESTABLE and is not asserted here; `net` -281.41 IDR is not a day-loss figure.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF; this patrol is not licensed broker/adviser advice and changes no orders.
- Bottom line: no hard-limit breach and no new activity, but the promotion-proof gap and the demotion/validation inconsistency remain unresolved — report FAIL on completeness until on-order proof is restored.
