# Standing liquidity patrol — 2026-12-03 01:34

Source: `/home/stocks/state/business-market.json` — `date` 2026-12-03, `generatedAt` 1796236444117 (2026-12-02T18:34:04Z), 29 instruments.

## 1. Finding: one session of data, still no liquidity change to report

**Nothing here changed that can honestly be called a liquidity change: the universe advanced by one session (nasdaq 305 → 306 bars) and the file still carries no spread, bid/ask, depth, order book, queue, fill-probability or true-volume field, so no market-making quote can be priced from it — and none is proposed.**

- Coverage moved: all 16 nasdaq series are now `bars` 306 with `to` 2026-12-01 (the 2026-12-02 10:36 patrol recorded 305). fx, crypto, perp and XMRUSD kept the same bar counts (311/1022/1022/730) and their last bar is still 2026-12-01, so they did not advance.
- `ageDays` is 2 for all 28 series that carry the field (1 for fx/crypto/perps/XMRUSD on the previous patrol): the calendar date rolled forward, the fx/crypto tails did not.
- The two refusals are unchanged, same reason strings: CL and GC.
- The book drifted down slightly: NAV 938,081 → 937,622 IDR, gross 286,233 → 284,443 IDR.

## 2. Coverage evidence

29 instruments: 27 `tradable: true` with `reasons: []`, 2 refused. Top-level `gaps: []`.

| provider: symbols | n | bars | missing | longestHole | ageDays |
|---|---|---|---|---|---|
| nasdaq: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, NDX | 16 | 306 | 11 | 1 | 2 |
| frankfurter: EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | 5 | 311 | 6 | 2 | 2 |
| binance: BTCUSDT, ETHUSDT, SOLUSDT | 3 | 1022 | 0 | 0 | 2 |
| kraken: XMRUSD | 1 | 730 | 0 | 0 | 2 |
| binance_perp: BTCUSDT-PERP, ETHUSDT-PERP | 2 | 1022 | 0 | 0 | 2 |
| alphavantage: CL, GC | 2 | 119 / 0 | 54 / absent | 3 / absent | 2 / absent |

- **CL** (market futures, provider alphavantage, assetClass commodity): reason `"31.2% of expected sessions missing"` — `bars` 119, `missingSessions` 54, `longestHole` 3, `from` 2026-06-12 to `to` 2026-12-01.
- **GC** (market futures, provider alphavantage): reason `"no cached series"` — `bars` 0. It carries no `missingSessions`, `longestHole`, `ageDays`, `assetClass`, `from`/`to` or `last` field at all.
- 11 series carry a single flat bar (`longestFlatRun` 1): JPM, XOM, SPY, XLK, XLE, GLD, EURUSD, GBPUSD, SGDUSD, AUDUSD, SOLUSDT.
- One limit breach passes on corroboration: NVDA `maxMovePct` 0.3148 exceeds its `maxMoveLimitPct` 0.3 (2026-11-23) but carries `moveCorroboration` (`rangeOk` true, `volumeMultiple` 6.58) and stays `tradable: true`.

## 3. What the file cannot evidence

A grep of `business-market.json` for `spread|bid|ask|depth|orderBook|quote|liquidity|volume` returns 3 hits, all inside NVDA's `moveCorroboration` (`volumeMultiple` 6.576, `volume` 782,593,300, `medianVolume` 119,001,150, one bar, 2026-11-23). The same grep on `business-snapshot.json` for `quote|spread|bid|ask|depth|maker|limitPrice|resting` returns nothing.

**No spread, no bid/ask, no depth, no order book, no queue position, no fill probability, no adverse-selection measure and no per-bar true volume exist for any of the 29 instruments. A market-making quote cannot be priced from these files.** Coverage is not liquidity: the table ranks who is least evidenced, not who is thin. `ageDays` 2 says only that the last bar is two calendar days old — it is not a freshness or quote-quality measure.

## 4. What this means for the book

- Capital 1,000,000 IDR. NAV 937,622.28 IDR; cash 941,040.46; gross 284,442.85 = **30.34% of NAV**; `leverage` 0.3048 (30.48% — that field is `committedNotional` 285,763.75 ÷ NAV, not gross ÷ NAV); net -3,418.19; realized PnL -55,532.76; fees 7,495.77; drawdown 6.24% against the 25% ceiling.
- Positions: AAPL buy 140,512.33 IDR (unrealised -335.05) and GLD sell 143,930.52 IDR (unrealised +985.85) — **2 open positions against `maxOpenPositions` 6**. `tradesToday` 0 of `maxDailyTrades` 20. `killSwitch` false.
- **The office holds no market-making position and has never placed a resting quote.** All 30 orders in `orders` are `type: "market"` (30 filled `market` fills, all `source: "desk"`); the snapshot has no field able to hold a limit or maker order. The limits (`maxPositionPct` 0.2, `maxGrossExposurePct` 1, `maxLeverage` 2) would not themselves block a market-making entry — which is exactly why the evidence gap matters. **Nothing in these files licenses adding one, and none is proposed.** Simulated book only: no live trading, no real capital, no live broker, nothing resting, no order placed.

## 5. What would have to change

For the next patrol to say anything about liquidity, the market file (or a sibling file the office trusts) would have to carry per instrument and per bar: quoted bid/ask and spread, size at the top of book, order-book depth, a fill/queue model, an adverse-selection measure and a true per-bar volume series — and the snapshot would have to be able to hold a non-`market` order type. Until then the desk can count sessions and refuse the two unquotable series, but it cannot price a quote.
