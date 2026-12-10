# Standing Data-Integrity Patrol — 2026-12-11 09:00

Scope: routine data-integrity patrol. Read business-snapshot.json and business-market.json. Simulated capital only; no live trading.

## Summary
- Market date 2026-12-11, 29 instruments evaluated, top-level gaps: [] (none).
- 27/29 tradable with reasons=[]; 2/29 flagged untradable by the data layer (integrity gate holds).

## Instrument integrity (by class)
- Equities (8, AAPL/MSFT/NVDA/AMZN/GOOGL/META/JPM/XOM): tradable, bars=312, 2025-09-15..2026-12-09, age=2d, missingSessions=11, longestHole=1, flatRun=0. OK.
- ETFs (4, SPY/QQQ/IWM/XLK): tradable, bars=312, age=2d, missingSessions=11, longestHole=1. OK.
- Indices (2, ^GSPC/^IXIC): tradable, bars=312, age=2d, missingSessions=11, longestHole=1. OK.
- FX (5, EURUSD/JPYUSD/GBPUSD/SGDUSD/AUDUSD): tradable, bars=315, age=1d, missingSessions=6, longestHole=2. OK (calendar differs from equities; consistent).
- Crypto spot (4, BTCUSDT/ETHUSDT/SOLUSDT/XMRUSD): tradable, bars=450, age=2d, missingSessions=0, longestHole=0. OK.
- Crypto perp (2, BTCUSDT-PERP/ETHUSDT-PERP): tradable, bars=450, age=2d, missingSessions=0, longestHole=0. OK.
- Futures (2): **NOT TRADABLE**.
  - CL (alphavantage): bars=125, 2026-06-12..2026-12-09, age=2d, missingSessions=56 (30.9% of expected), longestHole=3, tradable=false, reason="30.9% of expected sessions missing". Data gap is material; do not trade.
  - GC (alphavantage): bars=0, no cached series, tradable=false, reason="no cached series". No data; do not trade.

## Book/risk cross-check
- 1 open position (GLD short, 136,023 IDR, ~15% NAV). GLD is tradable with clean data.
- No refusals recorded, no kill switch, drawdown 9.4% < 25%, trades today 0/20.

## Action / escalation
- No new escalation required: both bad instruments are already marked tradable=false with explicit reasons, so the desk/risk layer is protected. 
- Recommend: refresh/fill GC series and repair CL missing sessions before any futures strategy is considered; keep both blocked from execution until tradable=true with clean reasons.
