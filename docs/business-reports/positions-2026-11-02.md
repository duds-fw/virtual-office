# Positions — 2026-11-02

Source `/home/stocks/state/business-snapshot.json`: date 2026-11-02, NAV IDR 998,800, cash IDR 698,800, gross IDR 600,000 (60.1% of NAV), realized PnL IDR 0, fees IDR 1,200, drawdown 0.12%, 4 open positions. All unrealised PnL IDR 0.

- **XLE** (etfs, buy, 0.118043 units, value 150,000) — WHY OPEN: desk target-weight 1.00 buy under `XLE-trend-fast10-slow20`. PROMOTED STRATEGY: `XLE-trend-fast10-slow20` (promoted; validation pass; OOS Sharpe 2.257, max DD 13.94%). UNREALISED: 0. CLOSE WHEN: fast (10-bar) SMA crosses below slow (20-bar) SMA / target sign flips, or risk limits (25% kill, 20% name cap).
- **XOM** (equities, buy, 0.044141 units, value 150,000) — WHY OPEN: desk target-weight 1.00 buy under `XOM-trend-fast10-slow30`. PROMOTED STRATEGY: `XOM-trend-fast10-slow30` (promoted; OOS Sharpe 2.301, max DD 6.51%). UNREALISED: 0. CLOSE WHEN: fast (10-bar) SMA crosses below slow (30-bar) SMA / target flips, or drawdown toward 22.66% backtest max / 25% kill.
- **GLD** (etfs, sell, 0.023232 units, value 150,000) — WHY OPEN: desk target-weight -1.00 sell under `GLD-momentum-lookback30-threshold0`. PROMOTED STRATEGY: `GLD-momentum-lookback30-threshold0` (promoted; OOS Sharpe 1.372, max DD 13.87%). UNREALISED: 0. CLOSE WHEN: momentum target flips to 0 or +1.00, or risk limits.
- **NVDA** (equities, buy, 0.040390 units, value 150,000) — WHY OPEN: desk target-weight 1.00 buy under `NVDA-mean_reversion-entry1-period20`. PROMOTED STRATEGY: `NVDA-mean_reversion-entry1-period20` (promoted; OOS Sharpe 0.738, max DD 18.95%). UNREALISED: 0. CLOSE WHEN: mean-reversion target moves to 0 / exit signal, or risk limits.

Finding: none — every open position maps to a promoted strategy.
Verdict: 4 positions open, all strategy-backed, all unrealised PnL 0; day-one flat portfolio.