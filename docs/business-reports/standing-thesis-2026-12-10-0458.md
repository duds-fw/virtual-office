# Standing Thesis Refresh — 2026-12-10 04:58 UTC

Source: `/home/stocks/state/business-candidates.json` (read-only; 40 candidates evaluated).

**Strongest candidate now:** IWM-mean_reversion-entry1-5-period10 (passes all in-sample checks: sharpe 1.50, max drawdown 4.4%, 70 trades, mean_reversion). It ranks above the other passing candidates (GLD-momentum lookback30 sharpe 1.17; XMRUSD-mean_reversion-entry2-period30 sharpe 1.09, maxDD 23.6%; AAPL-trend-fast10-slow20 sharpe 1.04) on risk-adjusted return with the shallowest drawdown. **Fact that would change the call:** none of the passing candidates show out-of-sample evidence (oosSharpe 0 / oosTrades absent in the snapshot); a material OOS Sharpe < 0 (or OOS trade count failing the minimum) would demote IWM from “strongest” to “unproven”, and the XMRUSD candidate’s 23.6% drawdown (near the 25% limit) would flip it to avoid on any further deterioration.
