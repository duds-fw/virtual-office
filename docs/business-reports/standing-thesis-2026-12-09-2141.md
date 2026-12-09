# Standing Thesis Refresh — 2026-12-09 21:41 UTC

Source: `/home/stocks/state/business-candidates.json` (40 candidates evaluated, 5 criteria; top by out-of-sample Sharpe among passing).

**Strongest candidate now:** `AAPL-trend-fast10-slow20` (AAPL, trend, fast=10/slow=20). It passes all checks with Sharpe 1.07 (OOS 1.39), total return +25.05% (OOS +9.47%), max drawdown 12.37%, 42 trades (OOS 13), hit rate 76.2%, profit factor 11.67. It leads the passing set on out-of-sample Sharpe while keeping drawdown well under the desk's 25% limit.

**Runners-up (context):** XMRUSD-mean_reversion-entry2-period30 (Sharpe 1.09, OOS 1.18, +124.1% total but 23.6% max DD, near the limit) and IWM-mean_reversion-entry1-5-period10 (Sharpe 1.50, OOS 0.74, max DD 4.4%).

**Fact that would change the call:** a breakdown of AAPL trend confirmation (fast/slow crossover failing with OOS Sharpe decaying below 0 or drawdown breaching the 12–15% band), or XMRUSD mean-reversion sustaining OOS > 1.2 while its drawdown is contained below ~15% — which would make XMRUSD's higher return/risk profile preferable. Also any data-integrity flag on AAPL bars would invalidate.
