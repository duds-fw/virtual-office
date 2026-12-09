# Data Integrity Check 2026-12-10

- Date (UTC): 2026-12-10
- Instruments total: 29
- Tradable: 27
- Failed (tradable=false): 2

## Failed instruments (MUST NOT TRADE TODAY)

| Symbol | Family | Bars | Last | Reasons | May trade today |
|---|---|---:|---:|---|---|
| CL | commodity (futures) | 125 | 99.47 | 30.9% of expected sessions missing (>10% gap threshold) | NO |
| GC | futures | 0 | - | no cached series (fetch error: Invalid API call / TIME_SERIES_DAILY) | NO |

## Tradable instruments (27)

AAPL, MSFT, NVDA, AMZN, GOOGL, META, TSLA, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, NDX, EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD, BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD, BTCUSDT-PERP, ETHUSDT-PERP (all tradable=true per business-market.json; USD/IDR 18398).

## Near-limit warning (tradable but notable)

- NVDA: max single-session move 31.48% vs class limit 30% (maxMoveAt 2026-05-28). Marked tradable by the data layer but the move breaches the configured class limit; treat with caution and do not override risk controls.

## Verdict

2 instruments fail integrity checks and MUST NOT be traded today (CL, GC). The remaining 27 pass.

No configuration changed. Failed instruments must not be traded.
