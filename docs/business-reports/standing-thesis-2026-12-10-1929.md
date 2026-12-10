# Standing Thesis Refresh — 2026-12-10 19:29

**Strongest candidate now:** IWM mean_reversion (period=10, entry=1.5) remains the top passing candidate on the measured shortlist (sharpe 1.50, max drawdown 4.37%, 70 trades, passes=True). It edges the other promoted/passing rules on risk-adjusted return and drawdown control: GLD momentum (lookback=30, threshold=0; sharpe 1.17, dd 13.87%, 102 trades, passes) and XMRUSD mean_reversion (period=30, entry=2; sharpe 1.09, dd 23.58%, 84 trades, passes) are viable but carry materially deeper drawdowns, while AAPL trend (fast=10, slow=20; sharpe 1.04, dd 12.37%, 43 trades, passes) is thinner on trade count.

**Fact that would change the call:** If IWM’s out-of-sample/live slippage or fill quality pushes realized drawdown toward the XMRUSD-like ~24% band, or if its win/edge collapses below the passing threshold on the next validation run, promote GLD-momentum as the lead (higher trade sample, lower complexity) and park IWM back to research.
