# Standing thesis - 2026-11-20 (10:07)

Strongest candidate: AAPL-trend-fast10-slow20 (equities/nasdaq, trend fast10/slow20; 298 bars, 2025-09-15 to 2026-11-18). Of 1,107 evaluated over 41 menu entries, only two clear all gates; AAPL is stronger. Exact metrics: in-sample Sharpe 1.1559392863519238; out-of-sample (OOS) Sharpe 1.6677585991707182 (above in-sample, no decay); max drawdown 0.1236806841735733, OOS 0.04875182711874144; 40 trades, 11 OOS; profit factor 11.253958865770656; hit rate 0.75. It passes all five checks - sharpe, outOfSampleSharpe, trades, outOfSampleTrades, drawdown - against limits minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5; passes: true. Runner-up IWM-mean_reversion-entry1-5-period10 also passes but has lower OOS Sharpe (1.264340554040155).

Fact that would change the call: AAPL's win rests on OOS Sharpe 1.6677585991707182 backed by just 11 OOS trades, one above the 10-trade floor (IWM: 21). If a larger OOS window pushed it below IWM's 1.264340554040155 or the 0.5 requirement, the pick flips to IWM.

Figures: /home/stocks/state/business-candidates.json (2026-11-20). No promotion, order or limit change.
