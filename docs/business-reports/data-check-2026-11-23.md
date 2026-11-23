# Market data soundness check — 2026-11-23

Source: `/home/stocks/state/business-market.json` (file date `2026-11-23`).
Method: every instrument's own `tradable` verdict and `reasons` list were read
from that file. No verdict below was inferred or changed; no configuration was
modified.

## Summary

- Instruments checked: **29**
- Instruments failing: **2** (`CL`, `GC`)
- Instruments passing: 27

## Failing instruments

A `tradable: false` verdict means the series failed one or more soundness
checks (freshness, session gaps, missing-session share, flat runs, one-session
move against the asset-class limit, or a currency the office cannot value in
rupiah). **A failed instrument must NOT be traded — it may not be traded
today.** This is stated plainly and applies to both instruments below.

| Symbol | Market | Provider | Tradable | Reasons from source | May be traded today? |
|--------|--------|----------|----------|---------------------|----------------------|
| CL | futures (commodity) | alphavantage | false | "30.2% of expected sessions missing" | **No — must NOT be traded.** |
| GC | futures | alphavantage | false | "no cached series" | **No — must NOT be traded.** |

### CL (crude oil futures)

- `tradable: false`
- Reason recorded: **30.2% of expected sessions missing**.
- Supporting figures in the source: `bars: 113` over `2026-06-12` to
  `2026-11-20`, `missingSessions: 49`, `longestHole: 3`, `ageDays: 3`.
  The 30.2% missing-session share exceeds the allowed one-tenth (10%) of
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

## Passing instruments (27)

All other instruments carry `tradable: true` with an empty `reasons` list in
the source: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM,
XLK, XLE, GLD, COMP, NDX, EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD, BTCUSDT,
ETHUSDT, SOLUSDT, XMRUSD, BTCUSDT-PERP, ETHUSDT-PERP.

## Change since the previous check (2026-11-20)

- Instrument count rose from 28 to 29: **XMRUSD** (kraken, crypto) is new in
  today's file and carries `tradable: true` with an empty `reasons` list.
- `CL` remains failing for the same reason; its recorded missing-session share
  moved from "30.4% of expected sessions missing" to "30.2% of expected
  sessions missing", with `bars` 112 → 113 and `ageDays` 1 → 3.
- `GC` remains failing for the same reason ("no cached series", `bars: 0`).
- The file's top-level `gaps` array is empty.

## Action

Reported only. No configuration was changed to fix the two failures. `CL`
and `GC` should be treated as untradeable until the underlying data problem
(missing sessions for CL; absent series for GC) is resolved and a fresh check
confirms a `tradable: true` verdict.
