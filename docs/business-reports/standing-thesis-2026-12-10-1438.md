# Standing thesis refresh — 2026-12-10 14:38

Source: `/home/stocks/state/business-candidates.json` (2026-12-10, menuSize 41, evaluated 1148, criteria: Sharpe>=1, OOS Sharpe>=0.5, minTrades 30, OOS trades 10, maxDD<=25%).

## Strongest candidate now
**IWM-mean_reversion-entry1-5-period10** (IWM, etf, mean_reversion, period=10 entry=1.5) is the strongest passing candidate on risk-adjusted terms: Sharpe 1.50, Sortino 2.12, total return 20.28%, max drawdown 4.37%, 70 trades (hit rate 57.1%, profit factor 7.65), OOS Sharpe 0.74 / OOS return 2.89% / OOS DD 3.70% over 14 OOS trades (all checks pass). It outranks the other passing names (AAPL-trend-fast10-slow20 Sharpe 1.04/OOS 1.29 but higher DD 12.4%; XMRUSD-mean_reversion-entry2-period30 Sharpe 1.09 but DD 23.6% and high turnover 137%) on drawdown-adjusted robustness.

## Fact that would change the call
This call flips if out-of-sample Sharpe falls below 0.5 (or OOS trades fail the minimum), if max drawdown breaches 25%, or if live execution/slippage erodes the observed edge (profit factor/turnover no longer supportive) — at which point the candidate should be demoted from consideration and re-evaluated.
