# Standing thesis refresh — 2026-12-11 10:39 UTC

Source: `/home/stocks/state/business-candidates.json` (2026-12-11, 40 candidates evaluated).

## Strongest candidate now
The strongest candidate on a risk-adjusted basis remains **IWM-mean_reversion-entry1-5-period10** (IWM, etfs, mean_reversion; Sharpe 1.48, Sortino 2.10, total return 20.0%, max drawdown 4.37%, hit rate 57.1%, profit factor 7.65, 70 trades, 2025-09-15→2026-12-10). It is already promoted and at target in the live-sim book (IWM long, uPnL flat). Runner-up: GLD-momentum-lookback30-threshold0 (Sharpe 1.28, return 47.5%, maxDD 13.9%, hit 83.3%) also promoted/at target. XMRUSD-mean_reversion-entry2-period30 shows higher raw return (124.1%) but materially worse drawdown (23.6%, near the 25% hard limit) and only 50% hit rate, so it is not the strongest on risk.

## Fact that would change the call
This call breaks if IWM's out-of-sample mean-reversion edge degrades (drawdown exceeds its historical 4.4% band toward double digits, or hit rate collapses below ~45% over the next 30 bars), or if a non-promoted candidate demonstrates superior risk-adjusted Sharpe with lower maxDD on the same window — in either case demote/re-evaluate IWM and promote the better-validated alternative.
