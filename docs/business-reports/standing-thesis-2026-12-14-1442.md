# Standing Thesis Refresh — 2026-12-14 14:42

**Task:** task_15kiva (aie) | **Source:** /home/stocks/state/business-candidates.json (generated 2026-12-14, 40 candidates evaluated)

## Strongest candidate now
The strongest candidate by out-of-sample Sharpe is **AMZN-mean_reversion-entry1-period20** (equities, AMZN, frankfurter/USD): Sharpe 0.356, OOS Sharpe 4.769, total return 6.89%, OOS return 36.57%, max drawdown 30.22%, 121 trades, hit rate/profit factor per registry checks passed. It outranks the next AMZN MR variants (period 30 OOS Sharpe 4.495; period 5 OOS Sharpe 4.352 but negative full-sample return) and the already-promoted MXNUSD-momentum-lookback30-threshold0 (OOS Sharpe 4.227, but lower drawdown 9.72% and already in the promoted set).

## What would change the call
Reject or demote this candidate if (1) max drawdown remains above the 25% book drawdown limit on a risk-adjusted basis (30.22% observed) making it unpromotable under risk rules, (2) OOS edge decays on the next refresh window (OOS Sharpe < 1.0 or OOS return turns negative), or (3) AMZN liquidity/spread regime shifts so the 121-trade turnover erodes net return after fees. Until drawdown is reconciled with the risk engine's promotion criteria, MXNUSD-momentum-lookback30-threshold0 remains the strongest *promotable* candidate.
