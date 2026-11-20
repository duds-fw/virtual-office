# Standing thesis refresh — 2026-11-20

Source: `state/business-candidates.json` (date 2026-11-20; 41-entry shortlist from 1107 evaluated; criteria minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5). Observational only — no promotion or order.

## Strongest candidate now

`IWM-mean_reversion-entry1-5-period10` is the strongest candidate right now: one of only two entries with `passes: true`, clearing all five checks (sharpe, outOfSampleSharpe, trades, outOfSampleTrades, drawdown). Recorded in-sample: Sharpe 1.6415006713584772, total return 0.20079424872455642, max drawdown 0.04369570821762152, 68 trades over 298 bars (2025-09-15 to 2026-11-18); out of sample: Sharpe 1.264340554040155, total return 0.039863044545616066, max drawdown 0.03698036649509932, 21 trades. It leads the other passing entry `AAPL-trend-fast10-slow20` (in-sample Sharpe 1.1559392863519238, out-of-sample Sharpe 1.6677585991707182 on 11 trades, max drawdown 0.1236806841735733) on in-sample Sharpe, drawdown and trade count — the more reliable sample. The single fact that would change the call is a re-measured out-of-sample Sharpe under the recorded 0.5 floor: IWM's 1.264340554040155 clears it today, but a later intake below 0.5 would fail `requireOutOfSampleSharpe` and remove it from the passing set.
