# Standing Thesis Refresh — 2026-12-10 21:29

**Scope:** routine thesis-lane refresh (business-candidates.json only). No shell commands run.

## Strongest candidate now
Among the four promoted, passing candidates (all checks pass: Sharpe, OOS Sharpe, trades, OOS trades, drawdown), **IWM-mean_reversion-entry1-5-period10** is the strongest on risk-adjusted evidence: Sharpe 1.50 (highest), profit factor 7.65, 70 trades, with promotion checks fully green (AAPL-trend-fast10-slow20 Sharpe 1.04/PF 12.07/43 trades; GLD-momentum-lookback30-threshold0 Sharpe 1.17/PF 5.10/102 trades; XMRUSD-mean_reversion-entry2-period30 Sharpe 1.09/PF 3.59/84 trades). The current book holds only a GLD short, so IWM mean-reversion remains the cleanest validated diversifier if an entry signal appears.

## Fact that would change the call
This call flips if IWM's out-of-sample Sharpe or trade-count check fails on refresh, if drawdown breaches the promotion limit, or if the live desk continues to see "no entry signal" while a higher-Sharpe candidate (re-evaluated) overtakes IWM on the same checks.
