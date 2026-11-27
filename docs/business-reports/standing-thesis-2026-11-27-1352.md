# Standing thesis refresh — 2026-11-27 13:52

The strongest candidate right now is **GLD-momentum-lookback30-threshold0**. Of 1,148 evaluated candidates, it passes all five checks with in-sample Sharpe 1.4277693895006311, sortino 1.802602038726259, total return 0.5297042408162629, max drawdown 0.13867715265174424 and 97 trades (hit rate 0.8247422680412371, profit factor 4.969352500274291). Its out-of-sample record is Sharpe 1.6295783863197273, return 0.12328168933390238, drawdown 0.09739194065421161 across 26 trades — more OOS trades than any other passer, including AAPL-trend-fast10-slow20 (1.7293808223507885 Sharpe on 11 OOS trades), XMRUSD-mean_reversion-entry2-period30 (1.4340594424959583), GLD threshold 0.02 (1.4187380630784223) and IWM (0.8070268392877232).

The single fact that would change the call is an independent validation on unseen data putting GLD's out-of-sample Sharpe below the 0.5 requirement, contradicting the measured 1.6295783863197273; that would disqualify it outright.

No candidate is promoted by this refresh. Promotion requires independent validation and happens only into simulated trading; no live capital and no real broker is involved.
