# Standing liquidity patrol - 2026-12-02 01:51

## 1. Finding: the office holds no liquidity evidence

**No spread, no bid/ask, no order book, no depth and no per-bar volume exist in this simulation's state: a spread cannot be measured here, and any spread stated as fact would be invented.**

- `/home/stocks/state/business-market.json`: no instrument object carries a `spread`, `bid`, `ask`, `depth`, `orderBook`, `quote`, `liquidity` or `volume` field - only bar, return and coverage fields. The only volume is NVDA's `moveCorroboration` (782,593,300 vs median 119,001,150), one bar.
- `/home/stocks/state/business-snapshot.json`: grep for those terms finds nothing; all 30 orders are `type: "market"`, `status: "filled"`, one `priceIdr` each: no limit order, no quote, no book interaction. Account: nav 938,075 IDR, gross 286,763 (leverage 0.306), fees 7,496.
- `/home/stocks/state` holds one `business-market.json` only.

## 2. What the office can see instead

29 instruments: 27 `tradable: true`, CL and GC not; `gaps: []`.

| set | bars | from | missing | hole | flat 1 |
|---|---|---|---|---|---|
| GC | 0 | - | - | - | - |
| CL | 118 | 2026-06-12 | 54 | 3 | 0 |
| nasdaq: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, NDX | 305 | 2025-09-15 | 11 | 1 | JPM, XOM, SPY, XLK, XLE, GLD |
| frankfurter: EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | 310 | 2025-09-15 | 6 | 2 | EURUSD, GBPUSD, SGDUSD, AUDUSD |
| kraken: XMRUSD | 729 | 2024-12-02 | 0 | 0 | 0 |
| binance: BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP | 1021 | 2024-02-14 | 0 | 0 | SOLUSDT |

`ageDays` = 2 for all 28 series (last bar 2026-11-30 vs date 2026-12-02); GC has none. Longest flat run anywhere: 1 bar.

Last session vs own record session (|ret1d| / maxMovePct): thinnest IWM 1.5% (0.07% vs 4.59%), JPYUSD 2.3% (0.06% vs 2.56%), ETHUSDT and ETHUSDT-PERP 2.6%; highest GOOGL 58.1% (7.35% vs 12.64% record), AUDUSD 46.7% (0.87% vs 1.85%), EURUSD 44.6% (0.57% vs 1.29%).

## 3. Any change worth noticing

**Verdict or data-quality change cannot be determined: no previous market summary is in scope**; here CL and GC are not tradable, the other 27 are, with empty `reasons`. Unusual moves (last bar 2026-11-30): **GOOGL** |ret1d| 7.35% vs |ret5d| 11.26%, |ret20d| 5.47%, 58.1% of its own record (12.64%, 2026-10-29): highest ratio in the office; **AUDUSD** |ret1d| 0.87% is 9.4x its |ret5d| 0.09% (|ret20d| 5.67%), 46.7% of its 1.85% record; MSFT |ret1d| 1.15% is 2.1x its |ret5d| 0.55%; GBPUSD 0.56% is 2.8x its 0.20%. No new record session: no `maxMoveAt` = 2026-11-30; latest records 2026-11-23 (NVDA, SPY, QQQ, XLK, COMP, NDX); NVDA's 31.48% (ceiling 30%) corroborated at 6.58x median volume.

## 4. Conclusion

A liquidity patrol here can conclude only that **no liquidity measurement is possible**: coverage, staleness and each instrument's own move scale, but no spread, no depth, and no measure of the market's capacity to absorb the office.
