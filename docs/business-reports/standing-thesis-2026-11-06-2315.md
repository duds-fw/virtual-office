# Standing Thesis — 2026-11-06 23:15
Evaluated 1107 candidates; 41 in menu; 4 pass all gates (min Sharpe 1, max DD 25%, min 30 trades, min 10 OOS trades, OOS Sharpe >=0.5).
Passing quality (in-sample / OOS):
- IWM mean_reversion p10 e1.5: 1.60 Sh / 4.4% DD / 66t / 56% hit / PF7.30; OOS 1.30 Sh (22t)
- JPM mean_reversion p30 e1: 1.01 Sh / 8.9% DD / 114t / 33% hit / PF3.77; OOS 1.66 Sh (18t)
- JPM mean_reversion p10 e1.5: 1.01 Sh / 5.2% DD / 64t / 44% hit / PF5.54; OOS 1.63 Sh (14t)
- GLD momentum lb30 thr0: 1.19 Sh / 13.9% DD / 92t / 79% hit / PF6.47; OOS 0.74 Sh (21t)
Scoring (0.5*in-sample Sharpe + 0.5*OOS Sharpe): IWM 1.45, JPM p30 1.34, JPM p10 1.32, GLD 0.96.
Ranking: 1 IWM mean_reversion p10 e1.5; 2 JPM mean_reversion p30 e1; 3 JPM mean_reversion p10 e1.5; 4 GLD momentum lb30 thr0.
Notes: GLD has weakest OOS Sharpe (0.74); JPM p30 has strongest OOS Sharpe (1.66); all passing candidates 290 bars (JPM/GLD) vs CL 100 bars (non-passing).