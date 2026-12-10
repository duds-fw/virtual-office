# Standing thesis refresh — 2026-12-10 09:49 UTC

Scope: `/home/stocks/state/business-candidates.json` (menuSize 41, evaluated 1148, 40 candidates listed; criteria: minSharpe 1.0, maxDrawdown 0.25, minTrades 30, min OOS trades 10, require OOS Sharpe 0.5).

## Strongest candidate now
**AAPL-trend-fast10-slow20** (AAPL, equities/NASDAQ, USD, trend fast=10 slow=20, 312 bars 2025-09-15→2026-12-09) is the strongest candidate on the measured evidence: it passes every check (sharpe, OOS sharpe, trades, OOS trades, drawdown). Metrics: Sharpe 1.04, Sortino 1.16, total return 24.2%, max drawdown 12.4%, 43 trades, hit rate 76.7%, profit factor 12.07, turnover 17.9%. Out-of-sample: Sharpe 1.29, return 8.7%, max drawdown 4.9%, 14 trades. It is the only candidate in the top slice shown with full passing checks and positive OOS confirmation.

## What would change the call
The call flips if out-of-sample Sharpe drops below 0.5 (or turns negative) on fresh bars, if max drawdown breaches 25%, or if live/paper execution shows hit rate and profit factor decaying materially versus the 43-trade backtest (i.e., the edge does not survive execution costs/slippage).
