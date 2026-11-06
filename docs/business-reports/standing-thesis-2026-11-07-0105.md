# Standing Thesis 2026-11-07 01:04:55

Source: /home/stocks/state/business-candidates.json (menuSize 41, evaluated 1107). Gates: Sharpe>=1, maxDD<=0.25, trades>=30, OOS trades>=10, OOS Sharpe>=0.5.
Result: 4/41 candidates pass all gates.

Ranking (by in-sample Sharpe, all passing):
1. IWM mean_reversion p10 e1.5 — Sharpe 1.60, Sortino 2.71, OOS Sharpe 1.30, MDD 4.37%, hit 56.1%, 66/22 trades.
2. GLD momentum lb30 — Sharpe 1.19, Sortino 1.49, OOS Sharpe 0.74, MDD 13.87%, hit 79.3%, 92/21 trades.
3. JPM mean_reversion p10 e1.5 — Sharpe 1.01, Sortino 1.56, OOS Sharpe 1.63, MDD 5.21%, hit 43.8%, 64/14 trades.
4. JPM mean_reversion p30 e1 — Sharpe 1.01, Sortino 1.45, OOS Sharpe 1.66, MDD 8.88%, hit 33.3%, 114/18 trades.

Candidate quality: 4 high quality (all gates met); 37 fail at least one gate (Sharpe, drawdown, trade count, or OOS trades). All data from candidates only; no external sources used.

Thesis: deploy only within the passing set; prefer IWM for highest in-sample Sharpe and deepest sample, JPM (p30) for strongest out-of-sample confirmation, and treat GLD as the weakest passing candidate due to the lowest OOS Sharpe.