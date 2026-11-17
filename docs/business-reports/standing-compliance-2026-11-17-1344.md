# Standing Compliance Patrol — 2026-11-17 13:44

Source: /home/stocks/state/business-snapshot.json (date 2026-11-17).

**Refused/rejected:** none — all 22 orders are `filled`, each with a `riskApproval` block and empty `warnings`; no risk block appears anywhere in the snapshot.

**Risk opened without a promoted strategy:** 3 orders that opened or increased exposure (`reduceOnly` false/null) predate any promotion record of their backing strategy — `ord_mvy7m2kv001` (XLE-trend-fast10-slow20; order 1793560499599 vs promoted 1793847294308), `ord_mvy7m2mj003` (XOM-trend-fast10-slow30; order 1793560499659 vs promoted 1793936094454), `ord_mw1i3kdg001` (same strategy; order 1793759510500). All three filled and were later closed.

**Positions:** one open (AAPL long, 140,364 IDR) backed by AAPL-trend-fast10-slow20 (promoted, no demotion) — no open position rests on a non-promoted strategy. Three reduce-only "orphan exit" orders closed non-promoted strategies (XOM-trend-fast30-slow40, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20).

**Kill switch:** off (`risk.killSwitch` = false).

**Trade count:** 1 today vs `limits.maxDailyTrades` 20 — within limit.

**Boundary:** live trading / real capital / real-money credentials are off; nothing in the snapshot enables them.
