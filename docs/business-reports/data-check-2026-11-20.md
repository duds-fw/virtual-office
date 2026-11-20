# Market data soundness check — 2026-11-20

Source: `/home/stocks/state/business-market.json` (file date `2026-11-20`).
Method: every instrument's own `tradable` verdict and `reasons` list were read
from that file. No verdict below was inferred or changed; no configuration was
modified.

## Summary

- Instruments checked: **28**
- Instruments failing: **2** (`CL`, `GC`)
- Instruments passing: 26

## Failing instruments

A `tradable: false` verdict means the series failed one or more soundness
checks (freshness, session gaps, missing-session share, flat runs, one-session
move against the asset-class limit, or a currency the office cannot value in
rupiah). **A failed instrument must NOT be traded — it may not be traded
today.** This is stated plainly and applies to both instruments below.

| Symbol | Market | Provider | Tradable | Reasons from source | May be traded today? |
|--------|--------|----------|----------|---------------------|----------------------|
| CL | futures (commodity) | alphavantage | false | "30.4% of expected sessions missing" | **No — must NOT be traded.** |
| GC | futures | alphavantage | false | "no cached series" | **No — must NOT be traded.** |

### CL (crude oil futures)

- `tradable: false`
- Reason recorded: **30.4% of expected sessions missing**.
- Supporting figures in the source: `bars: 112` over `2026-06-12` to
  `2026-11-19`, `missingSessions: 49`, `longestHole: 3`, `ageDays: 1`.
  The 30.4% missing-session share exceeds the allowed one-tenth (10%) of
  sessions missing.
- **Decision: may NOT be traded today. A failed instrument must NOT be
  traded.**

### GC (gold futures)

- `tradable: false`
- Reason recorded: **no cached series**.
- Supporting figures in the source: `bars: 0`, no `from`/`to`, no price or
  return fields. With no cached series there is no fresh, sound data on which
  to trade.
- **Decision: may NOT be traded today. A failed instrument must NOT be
  traded.**

## Passing instruments (26)

All other instruments carry `tradable: true` with an empty `reasons` list in
the source: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM,
XLK, XLE, GLD, COMP, NDX, EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD, BTCUSDT,
ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP.

## Action

Reported only. No configuration was changed to fix the two failures. `CL`
and `GC` should be treated as untradeable until the underlying data problem
(missing sessions for CL; absent series for GC) is resolved and a fresh check
confirms a `tradable: true` verdict.
