# Standing Liquidity & Spread Patrol — 2026-11-20 (11:37)

Owner: mm (Market Making). Sources: `state/business-market.json` and `state/business-snapshot.json`, both `date: 2026-11-20`.

## Spreads / liquidity
Clear — no change to report. Neither file contains a spread, bid/ask, depth, slippage or quote figure: `business-market.json` records only last price, returns, data-integrity stats and a `tradable` verdict; `business-snapshot.json` records fills, orders and risk. No spread/liquidity figure is recorded, so none is asserted here.

## Non-tradable instruments (`tradable: false`)
- **CL** (futures / alphavantage) — exact reason: "30.4% of expected sessions missing" (49 missing sessions). [business-market.json]
- **GC** (futures / alphavantage) — exact reason: "no cached series" (0 bars). [business-market.json]
Every other instrument is `tradable: true` with empty `reasons`.

## Fills / refusals today
None today. `risk.tradesToday = 0` in `business-snapshot.json`; all orders in `orders[]` have `status: "filled"`, and the newest fill (`fil_mwn41qbt002`, IWM) is timestamped 2026-11-19, not 2026-11-20. No refused/rejected order appears in either file.

No order was placed during this patrol.
