# Standing Thesis Refresh — 2026-12-14 09:23 UTC

Source: `/home/stocks/state/business-candidates.json` (2026-12-14, menu 40, 15 passing).

## Strongest candidate now
The strongest passing candidate is **CAT-momentum-lookback40-threshold0** (CAT, momentum, lookback=40, threshold=0): Sharpe 1.51, 70 trades, profit factor 3.52, and it clears all gates (in-sample & out-of-sample Sharpe, trade counts, drawdown) against criteria (minSharpe 1.0, maxDD 25%, minTrades 30, min OOS trades 10, OOS Sharpe ≥ 0.5). It is already promoted and held as an open short position (CAT, -136,706 IDR notional, ~flat uPnL), which aligns the live book with the measured edge.

## Fact that would change the call
This call breaks if CAT momentum regime flips (price breaks above the 40-bar lookback trend with sustained out-of-sample Sharpe < 0.5 or drawdown breaching 25%), or if the next evaluation shows the edge decaying below the minSharpe/trade-count gates; in that case retire the rule and close the CAT short rather than averaging down.
