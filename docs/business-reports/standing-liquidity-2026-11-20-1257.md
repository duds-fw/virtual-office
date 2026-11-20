# Standing Liquidity & Spread Patrol — 2026-11-20 12:57

Role: Market Making (`mm`). Evidence: `state/business-market.json` and `state/business-snapshot.json`, both dated 2026-11-20. File tools only; no orders placed.

## Clear report
No spread or liquidity change merits notice. Neither source file contains a bid/ask, spread, depth or liquidity figure, so there is no recorded value to compare and none is invented here.

## Instrument coverage (business-market.json)
- 28 instruments total; 26 tradable.
- 2 flagged `tradable: false`, exact reasons:
  - `CL` (futures/alphavantage): "30.4% of expected sessions missing" — bars 112, missingSessions 49, longestHole 3; last bar 2026-11-19.
  - `GC` (futures/alphavantage): "no cached series" — bars 0.
- `gaps` is empty.

## Fills / refusals today
- None. `risk.tradesToday = 0`; no refusal/rejection field exists and all 24 recorded orders carry `status: filled`.
- Most recent fill `fil_mwn41qbt002` (IWM sell) is at 1795066166153 = 2026-11-19, not today.
- One open position: AAPL buy, 0.02179 units.

## Last-bar freshness
Equities/ETFs/indices/crypto/perps last bar 2026-11-18 (ageDays 2); FX 2026-11-19 (ageDays 1); CL 2026-11-19; GC none.
