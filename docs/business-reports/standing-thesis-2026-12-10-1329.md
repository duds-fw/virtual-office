# Standing Thesis Refresh

Date: 2026-12-10 13:29 local

## Strongest candidate now
**IWM-mean_reversion-entry1-5-period10** (etfs, Nasdaq, USD) remains the strongest passing candidate on risk-adjusted quality: Sharpe 1.50 (Sortino 2.12), total return +20.28% over 312 bars (2025-09-15→2026-12-09), max drawdown only 4.37%, 70 trades (hit rate 57.1%, profit factor 7.65), with out-of-sample Sharpe 0.74 on 21 trades (OOS return +2.89%, OOS DD 3.70%). It clears every office check (min Sharpe, OOS Sharpe ≥0.5, trade counts, DD ≤25%). Runners-up that also pass are GLD-momentum-lookback30-threshold0 (Sharpe 1.17, DD 13.87%, OOS 0.62) and XMRUSD-mean_reversion-entry2-period30 (Sharpe 1.09, return +124.09% but DD 23.58%, near the limit); AAPL-trend-fast10-slow20 passes but with weaker edge concentration.

## Fact that would change the call
Demote/re-rank IWM if out-of-sample Sharpe falls below 0.5 on a rolling remeasurement **or** max drawdown breaches 25% (or approaches it with deteriorating hit rate/profit factor), indicating the 10-day/1.5σ mean-reversion edge has decayed; in that case promote the next passing candidate with healthier OOS (currently GLD-momentum or AAPL-trend) subject to independent validation.
