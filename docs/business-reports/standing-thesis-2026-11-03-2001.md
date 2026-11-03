# Standing Thesis — 2026-11-03 20:01

Strongest candidate: `XOM-trend-fast10-slow40`
(symbol XOM, trend strategy, NASDAQ, fast=10 / slow=40).

Measured performance:
- In-sample Sharpe: 1.776
- Out-of-sample (OOS) Sharpe: 1.9198
- Max drawdown: 17.23% (in-sample), 6.51% OOS
- Trades: 36 total, 11 OOS (threshold >=10 met)
- Total return: 50.0% in-sample, 12.44% OOS
- Hit rate: 77.8%, profit factor 9.50

Limitation: only 11 out-of-sample trades and a single-name,
short-history window (2025-09-09 to 2026-11-02, 290 bars),
so the OOS Sharpe estimate has wide sampling error and
concentration risk; passing gates reflect a small sample, not
proven robustness. Single symbol/provider (NASDAQ XOM) means
no cross-asset diversification evidence.