# Standing Thesis Refresh — 2026-11-27 14:52

**Strongest candidate: GLD-momentum-lookback30-threshold0.** Of 1148 evaluated candidates it is one of five passing every screen (minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, OOS Sharpe ≥ 0.5). Measured: in-sample Sharpe 1.4277693895006311 over 97 trades, hit rate 0.8247422680412371, profit factor 4.969352500274291, max drawdown 0.13867715265174424 — inside the 0.25 cap. The out-of-sample leg is stronger, not weaker: Sharpe 1.6295783863197273 over 26 trades, drawdown 0.09739194065421161. That robust, well-sampled confirmation beats IWM-mean_reversion-entry1-5-period10, whose Sharpe falls from 1.5225035739670068 to 0.8070268392877232 out of sample.

**Single fact that would change the call:** independent validation that fails to reproduce the 1.6295783863197273 out-of-sample Sharpe — dropping below the 0.5 requirement or breaching the 0.25 drawdown cap — would displace it; the 26 out-of-sample trades come from the same 303-bar 2025-09-15→2026-11-25 window.

No candidate is promoted. Promotion requires independent validation and happens only into simulated trading; no live capital or real broker is involved.
