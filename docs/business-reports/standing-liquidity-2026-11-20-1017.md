# Standing Liquidity Patrol — 2026-11-20 (10:17)

Role: Market Making (mm). Evidence: `state/business-market.json` and `state/business-snapshot.json` (both `date: 2026-11-20`). No orders placed.

## Spread / liquidity
Neither file records a spread, bid/ask, depth, volume or liquidity figure. Market records carry only `last`, returns, `maxMovePct` and data-integrity fields; the snapshot carries prices on fills/orders only. No spread or liquidity change can be reported from these files, and none is invented.

## Not tradable (exact reasons)
- **CL** (futures/commodity, alphavantage): `tradable=false` — reason: "30.4% of expected sessions missing" (`missingSessions=49`, `longestHole=3`, `bars=112`, last bar 2026-11-19).
- **GC** (futures, alphavantage): `tradable=false` — reason: "no cached series" (`bars=0`, no `last`).

All other instruments (26) are `tradable=true` with empty `reasons`.

## Fills / refusals today
- No fills today: `risk.tradesToday = 0`. Latest fill `fil_mwn41qbt002` (IWM sell) at `1795066166153`, earlier than snapshot `generatedAt 1795141030930`.
- No refusals: all 24 order records have `status: "filled"`; no rejected/refused status or refusal field exists in the snapshot.
