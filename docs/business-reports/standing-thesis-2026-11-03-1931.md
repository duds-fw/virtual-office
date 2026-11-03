# Standing Thesis — Business Candidates (2026-11-03)

Source: `/home/stocks/state/business-candidates.json` · 41-menu, 1066 evaluated, 5 gates.

## Strongest candidate
**XOM-trend-fast10-slow40** — XOM (equities, nasdaq, USD), trend strategy,
fast 10 / slow 40. Passes all five gates (`sharpe`, `outOfSampleSharpe`,
`trades`, `outOfSampleTrades`, `drawdown`).

## Measured OOS Sharpe
**1.9198** (out-of-sample, 11 trades, +12.44% return, 6.51% max DD).
In-sample Sharpe 1.7757, 36 trades, 50.01% total return, 17.23% max DD,
77.8% hit rate, profit factor 9.50, turnover 8.99%.

## Limitation that would change the call
The OOS verdict rests on only **11 trades** (one above the 10-trade floor)
over ~290 bars (~14 months), so the OOS Sharpe is a noisy estimate; one
additional losing trade or a longer forward sample could invalidate the
ranking and hand the top spot to **XOM-trend-fast5-slow40** (OOS Sharpe 1.7994)
or **XOM-trend-fast15-slow40** (1.6476). Compounding this, every
`slow=40` XOM variant reports an identical OOS max drawdown (0.0651),
indicating the OOS slices are not independent across parameter choices —
the 1.9198 headline should be treated as a single-family result, not
five independent confirmations.

Bottom line: strongest on measured OOS Sharpe, but promotion to a standing
position awaits a larger/longer out-of-sample window.
