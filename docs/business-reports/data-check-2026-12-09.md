# Market data integrity check — 2026-12-09

Source: /home/stocks/state/business-market.json (date 2026-12-09, 29 instruments, no reported gaps).

## Instruments that fail (not tradable today)

- **CL** (futures, commodity, USD, Alpha Vantage): 31.1% of expected sessions missing (56 of ~180 expected; 124 bars cached, 2026-06-12 to 2026-12-08; longest hole 3 sessions). May not be traded today.
- **GC** (futures, USD, Alpha Vantage): no cached series (0 bars). May not be traded today.

## All other 27 instruments

AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, NDX, EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD, BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD, BTCUSDT-PERP, ETHUSDT-PERP all carry tradable = true.

## Summary

2 of 29 instruments fail the data-integrity check and must not be traded today: CL (missing sessions) and GC (no cached series). No configuration was changed.