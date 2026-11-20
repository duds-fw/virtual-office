# Standing Liquidity Patrol — 2026-11-21 05:10

**Source used:** `business-market.json` date 2026-11-21, generatedAt **1795208830799**; `business-snapshot.json` generatedAt 1795208830818. Prior tick source was ~1795192630726, so the source has been regenerated (~4.5 h later). Only these two files were in scope and the prior tick's field values were not supplied, so a field-by-field diff is not possible: the comparison below is against the prior tick's timestamp and the observed per-provider baseline, not a stored prior record.

**No live spread data is present.** Neither file carries a live quote, bid/ask spread or depth field. Liquidity is assessed from the bar-continuity proxy only: `missingSessions`, `longestHole`, `longestFlatRun`, `bars`, `ageDays`. This is a data-continuity proxy, not a measured spread.

**Result: no notable spread or liquidity change.** Continuity is uniform within each provider group and consistent with a stable baseline:
- Nasdaq equities/ETFs/indices: 299 bars, 10 missing sessions, longest hole 1, age 2 d; flat runs 0–1.
- FX (frankfurter): 304 bars, 6 missing, longest hole 2, age 1 d.
- Crypto and perps (binance): 1010 bars, 0 missing, 0 hole, age 2 d — cleanest continuity.

No instrument's proxy degraded relative to its peers; nothing new to flag. `gaps` is empty.

**Non-tradable instruments (standing exclusions, not new events):**
- `CL` (alphavantage futures): tradable=false — "30.4% of expected sessions missing" (49 missing, longest hole 3, 112 bars). Structural data-quality exclusion.
- `GC` (alphavantage futures): tradable=false — "no cached series" (0 bars). Structural data-availability exclusion.

Both are persistent metadata exclusions, not a market event at this tick.

**Boundaries:** live trading OFF, real capital OFF, external publishing OFF — simulated/paper trading only. Not a licensed broker, adviser or fund manager. No limit loosened and no order placed by this patrol.
