# Standing thesis refresh — 2026-12-11 12:00

## Strongest candidate now
Strongest by in-sample Sharpe is **IWM-mean_reversion-entry1-5-period10** (etfs, mean reversion, fast/entry 1.5 / period 10): Sharpe 1.482, Sortino 2.098, total return +20.04%, max drawdown 4.37%, 70 trades (no out-of-sample Sharpe/trades recorded). It is already promoted and currently held long (0.02816 units, flat PnL at snapshot). Runner-up on risk-adjusted terms is CL-mean_reversion-entry1-period10 (Sharpe 1.295, DD 9.17%, 47 trades) but it is not promoted; GLD-momentum-lookback30-threshold0 has higher raw return (+47.5%) but lower Sharpe (1.275) and deeper DD (13.87%).

## Fact that would change the call
The call flips if IWM mean-reversion fails to mean-revert (price breaks and holds below the 10-period mean with expanding drawdown past the 4-5% historical band) or if out-of-sample validation shows Sharpe collapses below the promoted peers — in that case retire/replace with the next validated mean-reversion candidate (CL) only after independent OOS validation and risk approval.
