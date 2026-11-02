# Market data integrity check — 2026-11-03

Source: state/business-market.json (2026-11-03). 28 instruments were evaluated for tradability from the recorded market data.

## Not tradable today

- CL: provider alphavantage; bar count 0; exact reasons: no cached series. Not tradable today.
- GC: provider alphavantage; bar count 0; exact reasons: no cached series. Not tradable today.

Counts: total instruments 28; tradable 26; non-tradable 2.

Tradable instruments (26): AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, NDX, EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD, BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP.

Non-failed integrity issues: among the 26 tradable instruments, missingSessions range from 0 to 10, longestHole from 0 to 2, longestFlatRun from 0 to 1, and ageDays from 1 to 4; the JSON gaps array is empty.

Report only: no configuration changed. Hard limits unchanged.