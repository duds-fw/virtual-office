# Standing thesis — 2026-11-06 23:45
Universe: 40 candidate reports (menu 41), 1,107 evaluated; 4 pass all gates, 36 fail at least one. Source generated 2026-11-06 23:44:55. Criteria: Sharpe>=1, maxDD<=25%, trades>=30, OOS Sharpe>=0.5, OOS trades>=10.
Rank 1: IWM-mean_reversion-entry1-5-period10 — IS Sharpe 1.60, return 19.1%, maxDD 4.4%, 66 trades; OOS Sharpe 1.30 on 22 trades.
Rank 2: GLD-momentum-lookback30-threshold0 — IS Sharpe 1.19, return 38.9%, maxDD 13.9%, 92 trades; OOS Sharpe 0.74 on 21 trades.
Rank 3: JPM-mean_reversion-entry1-5-period10 — IS Sharpe 1.01, return 11.1%, maxDD 5.2%, 64 trades; OOS Sharpe 1.63 on 14 trades.
Rank 4: JPM-mean_reversion-entry1-period30 — IS Sharpe 1.01, return 16.6%, maxDD 8.9%, 114 trades; OOS Sharpe 1.66 on 18 trades.
Quality: 10.0% pass (4/40); failures concentrated in in-sample Sharpe (34), drawdown (14) and OOS trade count (15).
Scoring: all five gates true first, then in-sample Sharpe descending (OOS Sharpe and OOS trades tie-break).
Thesis: IWM is the lead on in-sample Sharpe; JPM variants show stronger OOS confirmation; GLD offers highest return but weakest OOS robustness.
Call changes if IWM OOS Sharpe falls below 1.0, GLD falls below its 0.5 OOS gate, or any JPM candidate sustains OOS Sharpe above 1.5 on 20+ OOS trades.