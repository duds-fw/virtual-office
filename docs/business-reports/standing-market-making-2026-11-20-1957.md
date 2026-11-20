# Standing market-making patrol — 2026-11-20 19:57

**VERDICT: NORMAL / CLEAR.** No live market-data failure. `gaps` is `[]`, and the two untradable instruments are long-standing standing exclusions, not a new degraded event. This patrol placed no orders.

## Basis and liquidity caveat

Sources: `/home/stocks/state/business-market.json`, `generatedAt` `1795175830907` = 2026-11-20T11:57:10.907Z; `/home/stocks/state/business-snapshot.json`, `generatedAt` `1795175830985` = 2026-11-20T11:57:10.985Z. Both carry `date: 2026-11-20`. Both `generatedAt` values were read fresh from source, not copied: the market timestamp advanced from the prior baseline `1795174630965` to `1795175830907` this tick.

`business-market.json` has **no live quote, spread, bid/ask, depth or volume fields** (field search: no matches). Liquidity is therefore ranked by **bar density and session continuity ONLY** — the `bars`, `missingSessions`, `longestHole` and `longestFlatRun` fields. This is a **proxy, not a spread**; it measures data continuity, not executable liquidity or transaction cost.

## Universe (market source)

- Total instruments **28**; tradable **26**, untradable **2**.
- `gaps`: `[]` (empty).

## Data integrity — untradable instruments

Both are **PRE-EXISTING standing exclusions, not new failures**:

- **CL** — futures / commodity, provider `alphavantage`. `tradable: false`; reason `30.4% of expected sessions missing`; **49 missing sessions**, `longestHole` 3, **112 bars** (2026-06-12 → 2026-11-19).
- **GC** — futures, provider `alphavantage`. `tradable: false`; reason `no cached series`; **0 bars**, no cached series, no `from`/`to`.

The other 26 instruments are `tradable: true` with empty `reasons` and no `gaps` entry.

## Liquidity proxy by category

Grouped only on fields that actually exist — `market` and `assetClass`. No quote or volume field is available.

| Category (source fields) | Symbols | Bars each | Missing sessions | Longest hole |
|---|---|---|---|---|
| Crypto / perps (`assetClass: crypto`) | BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP | 1010 | 0 | 0 (SOLUSDT `longestFlatRun` 1) |
| FX (`market: fx`, `assetClass: fx`) | EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | 303 | 6 | 2 |
| Equities (`market: equities`, `assetClass: stocks`) | AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM | 299 | 10 | 1 |
| ETFs (`market: etfs`, `assetClass: etf`) | SPY, QQQ, IWM, XLK, XLE, GLD | 299 | 10 | 1 |
| Indices (`market: indices`, `assetClass: index`) | COMP, NDX | 299 | 10 | 1 |
| Excluded | CL | 112 | 49 | 3 |
| Excluded | GC | 0 | — | — |

Ranking (proxy only): crypto/perps > FX > equities = ETFs = indices; CL excluded; GC unrankable (0 bars, no cached series).

Instrument returns in the market source are **market returns, not book P&L**, and are not used in this ranking. The worst per-instrument market returns this tick are AMZN `ret1d` -3.87% (`-0.038731605288713`) and NVDA `ret20d` -31.21% (`-0.31209650817586365`); both are market history, not realised or unrealised book P&L.

## Book state (snapshot)

NAV **931,748.83**; cash **792,789.66**; gross **418,651.63** (44.93% of NAV); leverage **0.4493x**; drawdown **6.83%**; open positions **3**; `tradesToday` **2** of 20.

Positions (`valueIdr`, % of NAV): AAPL buy **138,959.16** (14.91%); GLD sell **139,846.23** (15.01%); IWM buy **139,846.23** (15.01%). Largest position **15.01%** (GLD / IWM tied).

Kill switch `false`. **All 10 hard limits UNCHANGED — no limit was loosened.** All limits within bound: maxPositionPct 20% vs 15.01% largest position; maxGrossExposurePct 100% vs 44.93%; maxLeverage 2 vs 0.4493x; maxDrawdownPct 25% vs 6.83%; maxDailyLossPct 5% vs -4.85% worst per-order `riskApproval.measured.dailyChangePct` (`ord_mw4fm4yh011`; there is NO account-level `dailyChangePct` field); maxOpenPositions 6 vs 3; maxDailyTrades 20 vs 2; maxOrderNotionalPct 20% vs 16.35% largest order (`ord_mw0eheuq001`, 152,374.02 / NAV; there is NO top-level `orderPctOfNav`, only nested under `riskApproval.measured`); minNotionalIdr 5,000 vs 5,383.52 smallest recorded order. **0 warnings** on every order's `riskApproval`. These are the source values, read fresh.

All 26 snapshot order records are `status: filled`, matched by 26 fills; there are no open or pending orders, and this patrol placed none.
