# Standing thesis refresh — 2026-12-10 12:00

Source: `/home/stocks/state/business-candidates.json` (2026-12-10, 1148 evaluated, 4 pass).

## Strongest candidate now
**IWM-mean_reversion-entry1-5-period10** (etfs, IWM, mean reversion, period=10/entry=1.5) is the strongest on risk-adjusted evidence: highest in-sample Sharpe 1.50 (Sortino 2.12) with the lowest max drawdown among passers (4.37%) and solid sample size (70 trades, 21 OOS). It passes every gate (OOS Sharpe 0.74, OOS trades 21). Runners-up: GLD-momentum-lookback30-threshold0 (Sharpe 1.24, 45% return but 13.9% DD) and XMRUSD-mean_reversion-entry2-period30 (Sharpe 1.09, 124% return but 23.6% DD, near the 25% DD ceiling). AAPL-trend-fast10-slow20 passes but is the weakest passer (Sharpe 1.07, 42 trades).

## Fact that would change the call
If IWM OOS Sharpe decays below the 0.5 gate or its live/daily drawdown breaches ~5% (its historical max is 4.4%, leaving little room), demote it and promote GLD-momentum as the lead (higher return, still passes all gates) — or halt the mean-reversion sleeve if equity-ETF breadth mean-reversion fails across SPY/QQQ/IWM together.
