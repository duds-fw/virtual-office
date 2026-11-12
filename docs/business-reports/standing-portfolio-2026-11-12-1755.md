# Standing Portfolio Patrol — 2026-11-12 17:55

**Capital**: NAV 930,648 IDR | Cash 797,980 IDR | Gross exposure 418,715 IDR (45.0% of NAV) | Leverage 0.45x | Drawdown 6.9% | Open positions 3 / limit 6

**Exposure by market family**:
- Equities (NVDA + AAPL): 29.6% of NAV
- ETFs (GLD): 15.4% of NAV

**One risk**: NVDA and GLD positions exist behind demoted strategies (NVDA-mean_reversion-entry1-period20 and GLD-momentum-lookback30-threshold0 both held out OOS Sharpe below 0.5 floor). The risk engine refuses to open new positions without a currently promoted strategy — these two standing positions represent a compliance gap that should be addressed.

**One opportunity**: AAPL position is backed by AAPL-trend-fast10-slow20, a promoted strategy that cleared all five promotion criteria (OOS Sharpe 1.54, all thresholds met). This is the only position with a currently promoted strategy standing behind it.

**One action**: Close or reassign the NVDA and GLD positions to compliant strategies, or reduce sizing until they can be placed behind promoted strategies. AAPL position may be held under current promoted standing. Monitor IWM mean reversion which also cleared all five criteria and is actively trading.

This office is not a licensed broker, investment adviser or fund manager and does not present itself as one.