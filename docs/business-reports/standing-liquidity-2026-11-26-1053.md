# Standing market-making patrol: liquidity and data-shape control finding

Generated 2026-11-26 10:53 (task_jxfist, Monitoring). Sources: state/business-market.json (29 records), state/business-snapshot.json.

## Headline

Neither file holds a spread, bid/ask, quote, depth, volume or imbalance field; a case-insensitive search of both returns zero matches.
Quote quality is therefore unmeasurable, so this patrol records a control finding, not a measurement.

## Untradable records (current file)

**NVDA** - tradable false. maxMovePct 0.31483 (31.5%) on 2026-11-23 vs limit 0.3, reason "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; ret20d -0.28705.
Shape intact: 302 bars, missingSessions 10, longestHole 1. Unchanged.

**CL** - tradable false. missingSessions 51 ("30.5% of expected sessions missing"), longestHole 3, 116 bars only (2026-06-12 to 2026-11-25); ret20d +0.08714. Unchanged.

**GC** - tradable false. bars 0, reason "no cached series"; no from/to/last/ret*/missingSessions/maxMove fields, so no shape read is possible. Unchanged.

## Data-shape concerns, tradable instruments

**Nasdaq cohort (16, incl. NVDA)** - each: bars 302, 2025-09-15 to 2026-11-24, missingSessions 10, longestHole 1, ageDays 2, limit 0.3.
Ten isolated single-session holes in a daily-close series, no intraday bars anywhere. maxMovePct 0.0459 (IWM) to 0.1551 (MSFT, 2026-07-30), all inside the limit.

**FX cohort (5)** - EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD: bars 307, to 2026-11-25, missingSessions 6, longestHole 2, ageDays 1, limit 0.05.
Two-session holes are missing calendar days, distorting 20- and 30-bar windows. maxMovePct 0.0093-0.0256; widest 20d AUDUSD ret20d -0.0658.

**BTCUSDT-PERP, ETHUSDT-PERP** - perps copy spot: 59801.3 vs BTCUSDT 59832 (-0.05%), 1679.4 vs ETHUSDT 1680.11 (-0.04%); same bars 1015 and from/to, missingSessions 0, longestHole 0.
No price series of its own, so perp liquidity is not separately evidenced.

**XMRUSD** - only non-USDT crypto (kraken, market "xmr", currency USD), 723 bars, missingSessions 0, longestHole 0.
ret1d 0.0477 is the file's largest one-day gain; maxMovePct 0.2334 (2026-02-05) vs limit 0.5; ret20d -0.2056.

## Desk execution record

**The desk never quotes.** All 28 orders are type "market" and status "filled": no limit order, no resting order, no quote in the book.
Every fill carries its order's exact price and units, so all fills are full size: no fill-size distribution exists.

**One price for both sides.** Opposite-side pairs fill at an identical price inside one tick: GLD 6752871.21 at 1793847939419/1793847939450 (31 ms), AAPL 6463575.25 at 1794468977510/1794468977581 (71 ms).
Simulated effective spread: zero. Positions are marked at the last close x one rate (AAPL 354.07 x 18,229 = 6,454,342.03; GLD 325.45 x 18,229 = 5,932,628.05 IDR/USD): no bid, ask or mid adjustment.

## Instruments with clean, unremarkable records

BTCUSDT, ETHUSDT, SOLUSDT - 1015 bars each, missingSessions 0, longestHole 0, longestFlatRun 0-1, tradable true,
maxMovePct 0.1402 / 0.2188 / 0.2440 inside the 0.5 limit. Their -25% to -31% ret20d is market movement, not a data defect.

## Can the market-making question be answered here?

No. No spread, bid/ask, quote, depth, volume or fill-size distribution exists in either file: both are daily-bar summaries plus a market-order book that fills both sides at one price.
Quote quality, spread capture and market impact are unmeasurable from the office's own data. This stays a control finding until a quote/depth feed exists in state/ (open decision dec_af90q).

Nothing changed: NVDA, CL and GC are still the only records with tradable false, for the same reasons; the other 26 read tradable true with reasons []; no spread, quote or depth data exists in either file.
