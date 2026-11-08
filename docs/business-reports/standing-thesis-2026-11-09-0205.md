# Standing Thesis — 2026-11-09 (02:05 UTC)

Source: `/home/stocks/state/business-candidates.json` (date 2026-11-09, evaluated 1107, menu 41, criteria minSharpe=1, maxDD=0.25, minTrades=30, minOOSTrades=10, minOOSSharpe=0.5).

**Strongest candidate now:** `IWM-mean_reversion-entry1-5-period10` — IWM mean reversion (period 10, entry 1.5): in-sample Sharpe 1.665, Sortino 2.826, total return 20.1%, max drawdown 4.37%, 67 trades at 56.7% hit rate with profit factor 7.48; out-of-sample Sharpe 1.244 on 22 trades and 3.70% drawdown. It beats the other two passers (`JPM` 1.010 Sharpe / 1.632 OOS and `AAPL-trend` 1.050 / 1.307 OOS) on risk-adjusted return and drawdown while clearing every gate.

**Fact that would change the call:** `CL-mean_reversion-entry1-5-period10` posts a far higher Sharpe (2.871) and Sortino (10.98) with only 1.78% drawdown, but is disqualified solely on sample depth — 100 bars and just 19 in-sample / 7 out-of-sample trades versus the 30/10 thresholds. If CL's window were extended to the 290-bar span used by the equity names so it clears the trade-count gates, it would likely overtake IWM; conversely, if IWM's out-of-sample Sharpe slipped below ~1.0 on a re-run, JPM (OOS 1.632) becomes the leader. Only three candidates pass all five gates.
