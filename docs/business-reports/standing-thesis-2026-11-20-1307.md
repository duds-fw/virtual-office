# Standing thesis — 2026-11-20 (13:07 refresh)

**Strongest now: `AAPL-trend-fast10-slow20`.** Ranking by out-of-sample (OOS) Sharpe — the file's explicit robustness screen — among candidates passing all five screens: AAPL OOS Sharpe 1.6677585991707182 on 11 OOS trades, ahead of the only other pass, `IWM-mean_reversion-entry1-5-period10` at OOS Sharpe 1.264340554040155 on 21 OOS trades. AAPL in-sample: Sharpe 1.1559392863519238 on 40 trades; other recorded metrics — Sortino 1.2462957747656325, total return 0.26280105541158716, max drawdown 0.1236806841735733, hit rate 0.75, profit factor 11.253958865770656, turnoverPct 14.202374986278981, OOS total return 0.10544629763185442, OOS max drawdown 0.04875182711874144, bars 298 (2025-09-15 to 2026-11-18); all five checks true. Recorded counts: evaluated 1107, menuSize 41, passing all screens 2. IWM leads on in-sample Sharpe (1.6415006713584772 on 68 trades), so the call rests on the OOS ranking.

**The single fact that would change the call:** AAPL's OOS trade count revised to 9 or fewer — it records 11 against `minOutOfSampleTrades: 10`, a one-trade margin — which fails the OOS-trades screen and removes it from the passing set.

Figures trace only to business-candidates.json; no promotion, order, or looser limit is recorded or claimed.
