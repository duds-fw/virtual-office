# Standing liquidity patrol - 2026-12-02 10:36

## 1. Finding: the universe is countable, not quotable

**29 instruments, 27 `tradable: true`, 2 refused - and no spread, depth or volume field anywhere in the file to price a quote from.**

- `/home/stocks/state/business-market.json`, `instruments[0..28]`: 27 entries `tradable: true` with `reasons: []`; exactly two refused.
  - **CL** (futures, alphavantage, commodity): `bars` 119, `missingSessions` 54, `longestHole` 3, `ageDays` 1 - reason `"31.2% of expected sessions missing"`.
  - **GC** (futures, alphavantage, commodity): `bars` 0 - reason `"no cached series"`; carries no `ageDays` and no `maxMovePct`.
- `gaps: []`. `ageDays` is 2 for the 16 nasdaq series, 1 for fx, crypto, perps and XMRUSD.

## 2. Coverage - the only thing this file measures

| provider: symbols | n | bars | missing | longestHole | ageDays |
|---|---|---|---|---|---|
| nasdaq: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, NDX | 16 | 305 | 11 | 1 | 2 |
| frankfurter: EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | 5 | 311 | 6 | 2 | 1 |
| binance: BTCUSDT, ETHUSDT, SOLUSDT | 3 | 1022 | 0 | 0 | 1 |
| kraken: XMRUSD | 1 | 730 | 0 | 0 | 1 |
| binance_perp: BTCUSDT-PERP, ETHUSDT-PERP | 2 | 1022 | 0 | 0 | 1 |
| alphavantage: CL, GC | 2 | 119 / 0 | 54 / - | 3 / - | 1 / - |

11 series carry a single flat bar (`longestFlatRun` 1): JPM, XOM, SPY, XLK, XLE, GLD, EURUSD, GBPUSD, SGDUSD, AUDUSD, SOLUSDT.

## 3. Unfit to make a market in

GC and CL cannot be quoted at all: one has no series, the other is missing 31.2% of expected sessions with a 3-bar hole. That is a data failure, not a measured liquidity verdict. Of the 27 tradable instruments, **none can be certified quotable**. Weakest coverage is the nasdaq block (11 missing sessions) and the fx block (6 missing, 2-bar hole); crypto, perp and XMRUSD are complete. Coverage is not liquidity: this ranks who is *least* evidenced, not who is thin.

## 4. What is missing to price a quote

A grep of `business-market.json` for `spread|bid|ask|depth|orderBook|quote|liquidity|volume` returns two hits, both inside NVDA's `moveCorroboration` (`volume` 782,593,300 against `medianVolume` 119,001,150, one bar, 2026-11-23). That is a single-bar volume check for one instrument, not a market.

**No width, no size, no order book, no queue position, no fill probability and no adverse-selection measure exist here. A market-making quote cannot be priced from this file.**

## 5. What this means for the book

- Positions: AAPL buy 141,637 IDR, GLD sell 144,597 IDR - 2 of `maxOpenPositions` 6. `nav` 938,081, `gross` 286,233 (0.305 of NAV), `tradesToday` 0, `killSwitch` false.
- **The office holds no market-making position.** All 30 orders in `orders` are `type: "market"`: no resting quote has ever been placed, and no field exists to hold one.
- The limits (`maxPositionPct` 0.2, `maxGrossExposurePct` 1, `maxLeverage` 2, `maxDrawdownPct` 0.25) would not themselves block a market-making entry - which is precisely why the evidence gap matters. **Nothing in this file licenses adding one**, and none is proposed. Simulated book only: no live trading, no real capital, involved or implied.
