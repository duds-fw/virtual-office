# Standing thesis refresh — 2026-11-27 13:12

**Call.** The strongest candidate in `/home/stocks/state/business-candidates.json` right now is **GLD-momentum-lookback30-threshold0** (`passes: true`). It pairs in-sample Sharpe 1.4277693895006311 and Sortino 1.802602038726259 with total return 0.5297042408162629 and max drawdown 0.13867715265174424, inside the file's 0.25 cap, across 97 trades (hit rate 0.8247422680412371, profit factor 4.969352500274291). Its out-of-sample Sharpe is 1.6295783863197273 over 26 trades, the largest out-of-sample sample among the passing candidates. IWM's in-sample Sharpe is higher at 1.5225035739670068 but its out-of-sample Sharpe is only 0.8070268392877232; XMRUSD's return of 1.0098514272281198 comes with drawdown 0.23584288710294107 and Sortino 0.7117811352211445.

**Single fact that would change the call.** An independent, non-overlapping out-of-sample run in which GLD's Sharpe 1.6295783863197273 fails to clear this file's 0.5 requirement.

**No candidate is promoted.** Promotion requires independent validation and happens only into simulated trading. No live capital and no real broker are involved.
