# Independent validation — COMP-mean_reversion-entry2-period30 — 2026-12-09

Candidate: COMP-mean_reversion-entry2-period30 (COMP, indices, NASDAQ, USD). Rule: 30-bar mean-reversion, 2-SD entry, mean exit. Measured on 311 bars, 2025-09-15 to 2026-12-08.

Candidate evidence checked (business-candidates.json, business-snapshot.json, thesis-2026-12-09.md agree):
- In-sample: Sharpe 0.8038, Sortino 0.7761, total return 8.73%, max drawdown 3.98%, 31 trades, hit rate 35.48%, profit factor 3.95, turnover 29.88%.
- Out-of-sample: Sharpe 2.2819, total return 10.20%, max drawdown 1.89%, 10 trades.
- Snapshot status: research; no promotion record; validation null.

Criterion checks against the office promotion gate:
- Minimum Sharpe 1.0: FAIL at 0.8038.
- Maximum drawdown 0.25: PASS at 0.0398.
- Minimum trades 30: PASS at 31.
- Minimum out-of-sample trades 10: PASS at 10.
- Required out-of-sample Sharpe 0.5: PASS at 2.2819.

Verdict: fail. In-sample Sharpe 0.8038 is below the 1.0 floor; the candidate's own checks.sharpe is false and passes is false. Out-of-sample strength rests on only 10 trades and does not offset the in-sample failure. This is necessary, not sufficient; the office re-measures at promotion.

Source: business-candidates.json, business-snapshot.json, thesis-2026-12-09.md.