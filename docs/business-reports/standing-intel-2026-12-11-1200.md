# Standing Intelligence Refresh — 2026-12-11 12:00

Scope: routine intelligence refresh (file-read only). Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`.

## Market read (from market data + recent desk activity)
- Market file covers tracked instruments (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, ...). No market-data gaps flagged (`business_market_gaps = none`).
- Most notable recent mover by desk activity: **AAPL** — two fills on 2026-12 (ord_mwd8hwme003 sell 0.0228 @ 6,463,575 IDR, ord_mwd8hwod005 buy 0.02179 @ 6,463,575 IDR) indicating a trend-signal flip (AAPL-trend-fast10-slow20) and re-entry same session; net flat AAPL exposure after flip.
- **IWM** mean-reversion exit (sell 0.02865 @ 4,953,427 IDR, ord_mw5whdjb015) followed by current long hold (0.02816 @ 4,855,238 IDR, unrealised PnL ~0). **XOM** trend exit (sell @ 2,970,657 IDR). **GLD** held short with small unrealised gain (+5,569 IDR).

## Standing positions
| Symbol | Side | Units | Avg (IDR) | Mark (IDR) | Unrealised PnL (IDR) |
|---|---|---:|---:|---:|---:|
| GLD | sell | 0.0220 | 6,468,857 | 6,215,689 | +5,569 |
| IWM | buy | 0.0282 | 4,855,238 | 4,855,238 | 0 |

## One thing that changed since last report
- AAPL trend strategy flipped: prior long was closed (reduce-only sell) and a fresh long was opened the same day (2 trades today, both AAPL), leaving book net long IWM + short GLD while AAPL is flat-to-new-long per latest fill; confirms active desk turnover but within daily trade/risk limits.

## Data gaps
- None reported. Snapshot top-level nav/cash fields null in raw extract but tick summary provides authoritative NAV 911,274 IDR / gross 30% / drawdown 8.9%.

**Summary:** Book steady (NAV 911,274 IDR, DD 8.9%), 2 open positions (GLD short, IWM long), AAPL trend flip is the only material change; no data gaps.
