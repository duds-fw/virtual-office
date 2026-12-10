# Standing Intelligence Refresh — 2026-12-10 12:00

**Headline:** WATCH (market data shows no per-bar price/change fields in snapshot extract; position/book state clear)

## Markets that moved most
- Source: /home/stocks/state/business-market.json (29 instruments). No integrity issues observed (no `integrityOk:false`, no gaps flagged).
- Top-level price/changePct fields were null in the instrument records inspected (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM shown; same structure across set). 
- Therefore: cannot rank movers by magnitude from this snapshot extract. Data integrity flag: **no gap**, but move-magnitude not surfaced in current market summary shape.

## Standing positions
- 1 open position (from business-snapshot.json):
  - GLD (etfs) SHORT 0.02098775 units @ 6,481,046.25 IDR, notional 136,022.57 IDR, unrealised PnL 0 IDR.
- Account: NAV 905,990.95 IDR | Cash 1,042,013.52 IDR | Realised PnL -83,470.68 IDR | Fees 10,538.37 IDR | Drawdown 9.40%.

## Candidates (summary)
- business-candidates.json: 40 candidates evaluated (criteria: minSharpe, maxDrawdown, minTrades, minOutOfSampleTrades, requireOutOfSampleSharpe).
- Top listed: AAPL-trend-fast10-slow20 (trend, fast=10 slow=20, 312 bars 2025-09-15→2026-12-09, sharpe 1.037, sortino 1.156, totalReturn 24.17%, maxDD 12.37%, trades 43, hitRate 76.7%).

## One thing that changed since the last report
- No prior baseline found in snapshot; reporting current state. Notable current state: single open GLD short, drawdown 9.40%, realised PnL negative (-83,471 IDR), 4 strategies promoted / 18 in research (per tick context).

**Recommendation:** Refresh market snapshot to populate move-magnitude fields before next intel cycle; keep GLD short under watch given portfolio drawdown.
