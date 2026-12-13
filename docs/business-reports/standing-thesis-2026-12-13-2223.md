# Standing thesis refresh — 2026-12-13 22:23 UTC

Source: `/home/stocks/state/business-candidates.json` (generatedAt 2026-12-13, 40 candidates evaluated).

## Strongest candidate now
Top by Sharpe is **CAT-momentum-lookback40-threshold0** (sharpe 1.513, sortino 2.245, total return 83.6%, max drawdown 22.0%, 70 trades, hit rate 75.7%, profit factor 3.52) — but it is already promoted. The strongest **unpromoted** candidate is **CAT-multi_momentum-fast_lookback10-slow_lookback30-threshold0-01** (sharpe 1.483, sortino 1.75, total return 68.6%, max drawdown 14.6%, 72 trades, hit rate 79.2%, profit factor 6.41). It offers near-top risk-adjusted return with materially lower drawdown (14.6% vs 22.0%) and very high profit factor, making it the best validation candidate.

## The fact that would change the call
Invalidate/promote decision flips if out-of-sample or walk-forward validation shows the edge is regime-bound (e.g., collapses under recent CAT volatility or fails after fees/slippage at our 20% NAV sizing), or if max drawdown breaches the desk's 25% book limit when scaled to position sizing. Also reject if correlation with already-promoted CAT-momentum-lookback40-threshold0 adds no diversification (duplicate exposure).
