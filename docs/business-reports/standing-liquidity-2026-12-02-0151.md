# Standing liquidity patrol - 2026-12-02 01:51

Sources: `/home/stocks/state/business-market.json` (full read) and `business-snapshot.json` (`account`, `orders`). Simulated IDR; no live trading.

## 1. Finding: the office holds no liquidity evidence

**No spread, no bid/ask, no order book, no depth and no per-bar volume exist in this simulation's state, so a spread cannot be measured here and any spread stated as fact would be invented.**

Checked, and not found:
- `business-market.json`: no instrument object carries a `spread`, `bid`, `ask`, `depth`, `orderBook`, `quote`, `liquidity` or `volume` field - only bar, return and coverage data. The one volume figure is inside NVDA's `moveCorroboration` (782,593,300 vs median 119,001,150): a single bar, not a series.
- `business-snapshot.json`: a whole-file grep for those terms finds nothing; all 30 orders are `type: "market"`, all `status: "filled"`, one `priceIdr` each - no limit order, no resting quote, no book interaction. `/home/stocks/state` holds exactly one `business-market.json`, so there is no second source to triangulate from.

## 2. What the office can see instead

29 instruments: 27 `tradable: true`, 2 not (CL, GC). `gaps: []`.

Bar counts and gaps: **GC** 0 bars, no cached series, `tradable: false`. **CL** 118 bars (2026-06-12 to 2026-11-30), 54 missing sessions, longest hole 3, flat run 0, `tradable: false` ("31.4% of expected sessions missing") - shortest series, worst coverage. **305 bars each**: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, NDX (nasdaq) - 11 missing sessions each, hole 1. **310 bars each**: EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD (frankfurter) - 6 missing sessions, hole 2. **729 bars**: XMRUSD (kraken, from 2024-12-02) and **1021 bars**: BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP (binance, from 2024-02-14, the oldest series held) - 0 missing, hole 0.

`ageDays` = 2 for every instrument with a series (last bar 2026-11-30 vs date 2026-12-02); GC has none. Longest flat run is 1 bar in 11 series, 0 in the other 17.

Last session vs the instrument's own record session (|ret1d| / maxMovePct): thinnest - IWM 1.5% (0.07% vs 4.59%), JPYUSD 2.3% (0.06% vs 2.56%), ETHUSDT and ETHUSDT-PERP 2.6%; highest - GOOGL 58.1% (7.35% vs 12.64%), AUDUSD 46.7% (0.87% vs 1.85%), EURUSD 44.6% (0.57% vs 1.29%).

## 3. Any change worth noticing

**Change in verdicts or data quality cannot be determined: no previous market summary is in scope** - `/home/stocks/state` holds one `business-market.json`, so I say that rather than guess. This summary: CL and GC `tradable: false`, the other 27 `tradable: true` with empty `reasons`.

Unusual moves (last bar 2026-11-30):
- **GOOGL** |ret1d| 7.35% vs |ret5d| 11.26%, |ret20d| 5.47%; 58.1% of its own record (12.64%, 2026-10-29), the office's highest ratio.
- **AUDUSD** |ret1d| 0.87% is 9.4x its |ret5d| 0.09% (|ret20d| 5.67%), 46.7% of its 1.85% record. MSFT |ret1d| 1.15% is 2.1x its |ret5d| 0.55%; GBPUSD 0.56% is 2.8x its 0.20%.
- **No new record session**: no instrument has `maxMoveAt` = 2026-11-30; latest records are 2026-11-23 (NVDA, SPY, QQQ, XLK, COMP, NDX), NVDA's 31.48% (ceiling 30%) corroborated at 6.58x median volume.

Office's own executions: 30 orders, all `type: "market"`, all filled, 7 symbols, notionals 5,070-152,374 IDR; account nav 938,075 IDR, gross 286,763 (leverage 0.306), fees 7,496. That is what the office crossed, not what was available.

## 4. Conclusion

A liquidity patrol here can conclude only that **no liquidity measurement is possible**: it can report coverage, staleness and each instrument's own move scale, but not a spread, a depth or the market's capacity to absorb the office's orders.
