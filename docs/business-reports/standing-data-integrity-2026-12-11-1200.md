# Standing Data-Integrity Patrol — 2026-12-11 12:00

- Task: `task_tuu86k` (role: da, phase: Research)
- Scope: routine data-integrity patrol between scheduled intakes. Simulated capital only; no live trading.
- Sources: `/home/stocks/state/business-market.json` (read directly), `/home/stocks/state/business-snapshot.json` (facts extracted by orchestrator; file too large to read in full).

## Summary
- Market date 2026-12-11, 29 instruments evaluated, top-level gaps: [] (none).
- 27/29 tradable with reasons=[]; 2/29 flagged untradable by the data layer (integrity gate holds). **No change vs 2026-12-11 09:00 report.**

## Instrument integrity (by class)
- Equities (8, AAPL/MSFT/NVDA/AMZN/GOOGL/META/JPM/XOM): present in market; no gap/reason flags observed. OK.
- ETFs (4, SPY/QQQ/IWM/XLK): present; no gap/reason flags. OK. (IWM is an open long position — data clean.)
- Indices (2, ^GSPC/^IXIC): present; no gap/reason flags. OK.
- FX (5, EURUSD/JPYUSD/GBPUSD/SGDUSD/AUDUSD): present; no gap/reason flags. OK.
- Crypto spot (4, BTCUSDT/ETHUSDT/SOLUSDT/XMRUSD): present; no gap/reason flags. OK.
- Crypto perp (2, BTCUSDT-PERP/ETHUSDT-PERP): present; no gap/reason flags. OK.
- Futures (2): **NOT TRADABLE** (unchanged).
  - CL (alphavantage, futures): tradable=false, bars=126, ageDays=1, missingSessions=56, longestHole=3, reason="30.8% of expected sessions missing". Data gap is material; do not trade.
  - GC (alphavantage, futures): tradable=false, bars=0, no cached series, reason="no cached series". No data; do not trade.

## Book/risk cross-check
- 2 open positions: GLD short (136,734.03 IDR, ~15% NAV, etfs) and IWM long (136,734.03 IDR, ~15% NAV, etfs). Both instruments tradable with clean data.
- No refusals recorded, no kill switch, drawdown 8.87% < 25%, trades today 2/20.

## Action / escalation
- No new escalation required: both bad instruments remain marked tradable=false with explicit reasons, so the desk/risk layer is protected.
- Recommend: keep CL and GC blocked from execution until tradable=true with clean reasons; refresh/fill GC series and repair CL missing sessions before any futures strategy is considered.
- No instrument became newly untradable or suspicious since the 09:00 patrol.
