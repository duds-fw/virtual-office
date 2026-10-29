# Independent Validation — XOM-trend-fast10-slow30 (2026-10-29)

**Candidate validated:** XOM-trend-fast10-slow30 (XOM, equities, nasdaq, USD; dual SMA trend 10/30, long/flat). Thesis read: `docs/business-reports/thesis-2026-10-29.md` (first line carries this id).

## Promotion criteria check (measured, not recomputed)
- in-sample Sharpe 1.60 >= 1.0 — clear.
- max drawdown 22.66% <= 25% — clear.
- in-sample trades 33 >= 30 — clear.
- out-of-sample Sharpe 2.41 >= 0.5 — clear.
- out-of-sample trades 11 >= 10 — clear.

All five measured checks are true and `passes: true` on the shortlist.

## Evidence reviewed
- `/home/stocks/state/business-candidates.json` record (bars 290, 2025-09-04 to 2026-10-28).
- In-sample metrics: sharpe 1.60, sortino 1.97, return 43.58%, maxDD 22.66%, trades 33, hit rate 48.48%, profit factor 5.08, turnover 10.56%.
- Out-of-sample: sharpe 2.41, return 16.82%, maxDD 6.51%, trades 11.
- Thesis claim of long/flat trend on an energy major matches the measured profile (profit factor >5, low hit rate, OOS drawdown smaller).

## Risks
- OOS window contains only 11 trades; edge estimate has wide confidence interval.
- No promoted-strategy provenance in the snapshot; promotion must still pass the office's own re-measurement at promotion time.
- Independent of this verdict, a prior validation of this same id cannot stand in for re-validation after material code/param changes.

## Verdict
pass — rule clears all measured promotion criteria on both in-sample and out-of-sample data. Promotion, if approved, remains simulation only (paper trading) per office boundary.
