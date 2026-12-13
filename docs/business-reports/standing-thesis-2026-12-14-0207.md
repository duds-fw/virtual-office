# Standing Thesis Refresh — 2026-12-14 02:07 UTC

Source: `/home/stocks/state/business-candidates.json` (date 2026-12-14, menuSize 50, evaluated 40, candidates 40). Criteria: minSharpe 0.5, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe true.

## Strongest candidate now
**CAT-momentum-lookback40-threshold0** (CAT, equities/nasdaq, USD, momentum, lookback=40, threshold=0) is the strongest candidate by risk-adjusted return in the current slate. Measured over 290 bars (2025-10-17 → 2026-12-11): Sharpe 1.513, Sortino 2.245, total return 83.6%, max drawdown 21.96% (within 25% limit), 70 trades, hit rate 75.7%, profit factor 3.52, turnover 34.2%. It outranks the next MXNUSD momentum variants (Sharpe ~1.02–1.19, total return ~9–12%, lower drawdown ~7.6–9.7%) on absolute and risk-adjusted return, while remaining inside the drawdown cap.

## The fact that would change the call
This call flips if CAT's out-of-sample Sharpe falls below 0.5 or its max drawdown breaches 25% (the promotion criteria), if forward returns materially underperform the 83.6% in-sample total return with hit rate/profit factor decay, or if a competing candidate (e.g. an MXNUSD momentum variant) demonstrates superior out-of-sample Sharpe with materially lower drawdown at comparable turnover — making it the better risk-adjusted choice for the book's 9.1% current drawdown budget.
