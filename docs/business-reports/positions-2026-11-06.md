# Open positions — 2026-11-06

Account: NAV 958,529 IDR, cash 671,401, gross 574,869, leverage 0.60, drawdown 4.1%, realised PnL -6,732, fees 2,417. Four open positions at ~15% of NAV each; total unrealised PnL -32,322 IDR.

- **XLE** (ETF, long 0.1249 @ 1,151,554; value 143,870; unrealised -14,067). Open because XLE-trend fast10/slow20 still flags a long regime (target weight 1.00). Promoted strategy: `XLE-trend-fast10-slow20` (QA-validated). Close when fast10 crosses below slow20 (target weight 0/-1.00) or the strategy drawdown cap of 13.9% is breached.
- **XOM** (equity, long 0.0458 @ 3,068,696; value 140,588; unrealised -14,796). Open on the XOM trend signal (target weight 1.00). Promoted strategy: `XOM-trend-fast10-slow30` (OOS Sharpe 0.62). Close on crossover reversal (fast < slow) or if drawdown exceeds 22.7%.
- **NVDA** (equity, long 0.0404 @ 3,628,157; value 146,541; unrealised -3,459). Open on the mean-reversion entry signal (target weight 1.00). Promoted strategy: `NVDA-mean_reversion-entry1-period20` (OOS Sharpe 0.74, drawdown cap 19.0%). Close when price reverts to the 20-period mean (target weight 0).
- **GLD** (ETF, short 0.0213 @ 6,752,871; value 143,870; unrealised 0). Open because 30-day momentum is below threshold (target weight -1.00). Promoted strategy: `GLD-momentum-lookback30-threshold0` (OOS Sharpe 0.60). Close on a momentum sign flip (target weight +1.00).

Findings: none — every open position traces to a promoted strategy. Note for reconciliation: XOM has two further promoted variants (`XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`) that all report "already at target"; confirm intended driver and sizing so XOM exposure is not duplicated implicitly. An unpromoted research variant (`XLE-trend-fast10-slow30`) exists but does not back any open position.
