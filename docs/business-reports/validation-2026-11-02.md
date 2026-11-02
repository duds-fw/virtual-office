# Independent Validation — XOM-trend-fast10-slow30 (2026-11-02)

Candidate: XOM-trend-fast10-slow30 (XOM, equities, nasdaq, USD; SMA 10/30 trend). Thesis read: `docs/business-reports/thesis-2026-10-30.md` (first line carries this id).

Measured evidence (bars 290; 2025-09-08 to 2026-10-30):
- IS Sharpe 1.7108 >= 1.0 — pass.
- IS max drawdown 22.66% <= 25% — pass.
- IS trades 33 >= 30 — pass.
- OOS Sharpe 2.3006 >= 0.5 — pass.
- OOS trades 13 >= 10 — pass.
All office-recorded promotion checks are true and `passes: true`.

## Notes
Candidate is a single-stock energy trend rule; residual concentration and only 13 OOS trades remain the main risk. Office re-measures at promotion.

Verdict: pass.
