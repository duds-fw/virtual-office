# Standing Thesis — 2026-11-27 12:32

**Strongest candidate: GLD-momentum-lookback30-threshold0.** Of 1148 evaluations across 41 candidates, it is the standout passing candidate: in-sample sharpe 1.4277693895006311, totalReturn 0.5297042408162629, maxDrawdown 0.13867715265174424 over 97 trades, profitFactor 4.969352500274291, with out-of-sample sharpe 1.6295783863197273 and maxDrawdown 0.09739194065421161 on 26 out-of-sample trades. AAPL-trend-fast10-slow20 has a higher OOS sharpe (1.7293808223507885) but only 40 trades / 11 OOS; XMRUSD's totalReturn 1.0098514272281198 carries maxDrawdown 0.23584288710294107, near the 0.25 cap.

**Single fact that would change the call:** an independent, non-overlapping holdout reproducing GLD's out-of-sample sharpe below the required 0.5 instead of 1.6295783863197273. These are backtest figures, not independent validation.

**No promotion.** No candidate is promoted: promotion requires independent validation and happens only into simulated trading. No live capital or real broker is involved.
