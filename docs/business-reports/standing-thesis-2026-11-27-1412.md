# Standing thesis — 2026-11-27 14:12

Strongest candidate right now is **GLD-momentum-lookback30-threshold0** (ETF momentum, lookback 30, threshold 0). Of 1,148 evaluated configs on a 41-name menu it is one of five passing all five gates, and it carries the best combined evidence: in-sample Sharpe 1.4278 against out-of-sample Sharpe 1.6296, 97 trades including 26 out-of-sample, max drawdown 0.1387 (limit 0.25), total return 0.5297, hit rate 0.8247 and profit factor 4.9694. IWM's higher in-sample Sharpe (1.5225) is undercut by a far weaker out-of-sample 0.8070, and XMRUSD's larger return (1.0099) comes with drawdown 0.2358 and in-sample Sharpe of only 1.0713, so neither displaces it.

The single fact that would change the call is a failure to reproduce that out-of-sample Sharpe of 1.6296 on a genuinely untouched window: if independent replay shows it was an artefact of the 2025-09-15 to 2026-11-25 sample, the thesis falls to IWM or XMRUSD.

No candidate is promoted. Promotion requires independent validation and happens only into simulated trading; no live capital and no real broker are involved.
