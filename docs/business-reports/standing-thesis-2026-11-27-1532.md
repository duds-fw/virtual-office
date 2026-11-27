# Standing thesis refresh — 2026-11-27 15:32

The strongest candidate in the candidate file right now is `GLD-momentum-lookback30-threshold0` (lookback 30, threshold 0). It passes all five filters and has the best combined profile among passing candidates: in-sample Sharpe 1.4277693895006311, sortino 1.802602038726259, total return 0.5297042408162629, max drawdown 0.13867715265174424 over 97 trades, hit rate 0.8247422680412371 and profit factor 4.969352500274291; out of sample it holds Sharpe 1.6295783863197273, return 0.12328168933390238, drawdown 0.09739194065421161 across 26 trades. The nearest passing variant, threshold 0.02, has lower out-of-sample Sharpe (1.4187380630784223) and fewer out-of-sample trades (24).

The single fact that would change the call is an independent validation on a fresh period showing the out-of-sample Sharpe no longer clears the file's `requireOutOfSampleSharpe` of 0.5.

No candidate is promoted. Promotion requires independent validation and happens only into simulated trading; no live capital and no real broker are involved.
