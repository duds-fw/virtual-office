# Standing Thesis Refresh — 2026-12-11 05:00

Scope: routine thesis-lane refresh (business-candidates.json / strategy registry). No shell commands run. Simulated capital only.

## Strongest candidate now
Among the four promoted, passing candidates (all validation checks pass: Sharpe, OOS Sharpe, trades, OOS trades, drawdown), **IWM 10-bar mean reversion 1.5 sigma** (etfs, IWM) remains the strongest on risk-adjusted evidence: Sharpe 1.50 (highest), 70 trades, OOS Sharpe 0.74, max drawdown 4.37% (lowest). Comparators: GLD 30-bar momentum Sharpe 1.17 / OOS 0.62 / 102 trades / MDD 13.87%; AAPL 10/20 trend Sharpe 1.04 / OOS 1.29 / 43 trades / MDD 12.37%; XMRUSD mean_reversion period30 entry2 Sharpe 1.09 / OOS 1.18 / 84 trades / MDD 23.58% (highest DD, nearest the limit). The book currently holds only a GLD short (~15% of NAV, NAV ~905,991 IDR, drawdown 9.4%, no market gaps), so IWM mean-reversion is the cleanest validated diversifier if an entry signal appears.

## Fact that would change the call
This call flips if IWM's out-of-sample Sharpe or trade-count check fails on refresh, if its drawdown breaches the promotion limit, or if a re-evaluated candidate overtakes IWM on the same checks while the desk continues to see no actionable IWM entry signal.
