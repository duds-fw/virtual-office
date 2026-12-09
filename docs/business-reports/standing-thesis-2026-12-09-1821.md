# Standing Thesis Refresh

**Date:** 2026-12-09 18:21 UTC

## Strongest candidate now

The strongest candidate is **IWM-mean_reversion-entry1-5-period10** (US small-cap ETF, mean reversion, entry 1.5σ, 10-bar period). It passes every promotion check (Sharpe, OOS Sharpe, trades, OOS trades, drawdown) with the best in-sample Sharpe (1.50) and the lowest max drawdown (4.4%) across 70 trades (hit rate 57%, profit factor 7.65, total return 20.3%, OOS Sharpe 0.74, OOS return 2.9%, OOS max DD 3.7%, 21 OOS trades). Close runners-up also pass all checks but carry trade-offs: AAPL-trend-fast10-slow20 has the strongest OOS Sharpe (1.39) and profit factor (11.67) but higher drawdown (12.4%); GLD-momentum-lookback30-threshold0 (Sharpe 1.24, OOS 0.70, DD 13.9%) and XMRUSD-mean_reversion-entry2-period30 (Sharpe 1.09, OOS 1.18, DD 23.6% — near the 25% hard limit) both pass but with materially larger drawdowns. On a risk-adjusted basis at current limits, IWM mean reversion leads.

## Fact that would change the call

This call weakens or flips if: (1) rolling out-of-sample Sharpe drops at or below 0 (IWM OOS is already the weakest among passers at 0.74), (2) realized max drawdown breaches the promoted/risk limit (approaching 25%), (3) trade count dries up so the edge is no longer evidenced, or (4) a regime shift (sustained small-cap trend/volatility break) invalidates the 10-bar mean-reversion edge on fresh bars.
