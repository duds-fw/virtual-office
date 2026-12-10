# Standing Thesis Refresh — 2026-12-11 00:29

Scope: routine thesis-lane refresh (business-candidates.json only). No shell commands run.

## Strongest candidate now
Among the four promoted, passing candidates (all checks pass: Sharpe, OOS Sharpe, trades, OOS trades, drawdown), **IWM-mean_reversion-entry1-5-period10** remains the strongest on risk-adjusted evidence: Sharpe 1.50 (highest), profit factor 7.65, 70 trades, OOS Sharpe 0.74 (21 OOS trades), max drawdown 4.37%. Comparators: AAPL-trend-fast10-slow20 Sharpe 1.04 / PF 12.07 / 43 trades / MDD 12.37%; GLD-momentum-lookback30-threshold0 Sharpe 1.17 / PF 5.10 / 102 trades / MDD 13.87%; XMRUSD-mean_reversion-entry2-period30 Sharpe 1.09 / PF 3.59 / 84 trades / MDD 23.58%. The current book holds only a GLD short, so IWM mean-reversion is the cleanest validated diversifier if an entry signal appears.

## Fact that would change the call
This call flips if IWM's out-of-sample Sharpe or trade-count check fails on refresh, if drawdown breaches the promotion limit, or if a re-evaluated candidate overtakes IWM on the same checks while the desk continues to see "no entry signal" for IWM.
