# Standing thesis — 2026-11-06 23:35
Candidates: 41 listed, 1,107 evaluated, 4 pass all gates; 37 fail at least one gate. Source generated 2026-11-06 23:34:54.
Rank 1: IWM-mean_reversion-entry1-5-period10 — in-sample Sharpe 1.60, total return 19.1%, max drawdown 4.4%, 66 trades; OOS Sharpe 1.30 on 22 trades.
Rank 2: GLD-momentum-lookback30-threshold0 — in-sample Sharpe 1.19, total return 38.9%, max drawdown 13.9%, 92 trades; OOS Sharpe 0.74 on 21 trades.
Rank 3: JPM-mean_reversion-entry1-5-period10 — in-sample Sharpe 1.01, total return 11.1%, max drawdown 5.2%, 64 trades; OOS Sharpe 1.63 on 14 trades.
Rank 4: JPM-mean_reversion-entry1-period30 — in-sample Sharpe 1.01, total return 16.6%, max drawdown 8.9%, 114 trades; OOS Sharpe 1.66 on 18 trades.
Quality: 9.8% pass; failures are concentrated in negative in-sample Sharpe, drawdown, and trade-count gates.
Scoring/ranking logic: rank passing candidates by in-sample Sharpe; treat OOS Sharpe and OOS trade count as a tie-breaker.
Thesis: favor IWM as the overall leader; JPM is a robustness alternative on much thinner OOS evidence.
Call changes if IWM OOS Sharpe falls below 1.0, GLD falls below its 0.5 OOS gate, or a JPM candidate sustains OOS Sharpe above 1.5 at a larger OOS sample.