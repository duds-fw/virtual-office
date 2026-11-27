# Standing market-making patrol — 2026-11-27 08:32 (office clock, Asia/Jakarta)

**VERDICT: NORMAL / CLEAR.** No live market-data failure. `gaps` is `[]`, and the two untradable instruments are long-standing standing exclusions, not a new degraded event. This patrol placed no orders.

## Basis and liquidity caveat

Sources: `/home/stocks/state/business-market.json`, `generatedAt` `1795743130218` = 2026-11-27T16:32:10.218Z; `/home/stocks/state/business-snapshot.json`, `generatedAt` `1795743130237` = 2026-11-27T16:32:10.237Z. Both carry `date: 2026-11-27`. Both `generatedAt` values were read fresh from source, not copied: the market timestamp advanced from the prior baseline to `1795743130218` this tick.

`business-market.json` has **no live quote, spread, bid/ask, depth or volume fields** (field search: no matches). Liquidity is therefore ranked by **bar density and session continuity ONLY** — the `bars`, `missingSessions`, `longestHole` and `longestFlatRun` fields. This is a **proxy, not a spread**; it measures data continuity, not executable liquidity or transaction cost.

## Universe (market source)

- Total instruments **28**; tradable **26**, untradable **2**.
- `gaps`: `[]` (empty).

## Data integrity — untradable instruments

Both are **PRE-EXISTING standing exclusions, not new failures**:

- **CL** — futures / commodity, provider `alphavantage`. `tradable: false`; reason `30.5% of expected sessions missing`; **49 missing sessions**, `longestHole` 3, **112 bars** (2026-06-12 → 2026-11-19).
- **GC** — futures, provider `alphavantage`. `tradable: false`; reason `no cached series`; **0 bars**, no cached series, no `from`/`to`.

The other 26 instruments are `tradable: true` with empty `reasons` and no `gaps` entry.

## Liquidity proxy by category

Grouped only on fields that actually exist — `market` and `assetClass`. No quote or volume field is available.

| Category (source fields) | Symbols | Bars each | Missing sessions | Longest hole |
|---|---|---:|---:|---:|
| Crypto / perps (`assetClass: crypto`) | BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP | 1016 | 0 | 0 (SOLUSDT `longestFlatRun` 1) |
| FX (`market: fx`, `assetClass: fx`) | EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | 308 | 6 | 2 |
| Equities (`market: equities`, `assetClass: stocks`) | AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM | 303 | 10 | 1 |
| ETFs (`market: etfs`, `assetClass: etf`) | SPY, QQQ, IWM, XLK, XLE, GLD | 303 | 10 | 1 |
| Indices (`market: indices`, `assetClass: index`) | COMP, NDX | 303 | 10 | 1 |
| Excluded | CL | 112 | 49 | 3 |
| Excluded | GC | 0 | — | — |

Ranking (proxy only): crypto/perps > FX > equities = ETFs = indices; CL excluded; GC unrankable (0 bars, no cached series).

Instrument returns in the market source are **market returns, not book P&L**, and are not used in this ranking. The worst per-instrument market returns this tick are NVDA `ret1d` -3.91% (`-0.03912987514480615`) and `ret20d` -30.68% (`-0.30680657442659476`); both are market history, not realised or unrealised book P&L.

## Book state (snapshot)

NAV **933,129.87**; cash **933,411.28**; gross **284,509.04** (30.49% of NAV); leverage **0.3049x**; drawdown **6.687%**; open positions **2**; `tradesToday` **0** of 20.

Positions (`valueIdr`, % of NAV): AAPL buy **142,113.82** (15.23%); GLD sell **142,395.23** (15.26%). Largest position **15.26%** (GLD).

Kill switch `false`. **All 10 hard limits UNCHANGED — no limit was loosened.** All limits within bound: maxPositionPct 20% vs 15.26% largest position; maxGrossExposurePct 100% vs 30.49%; maxLeverage 2 vs 0.3049x; maxDrawdownPct 25% vs 6.687%; maxDailyLossPct 5% vs 0.0000% today; maxOpenPositions 6 vs 2; maxDailyTrades 20 vs 0; maxOrderNotionalPct 20% vs 15.0135% largest order; minNotionalIdr 5,000 vs 5,070.14 smallest recorded order. **0 warnings** on every order's `riskApproval`. These are the source values, read fresh.

All 28 snapshot order records are `status: filled`, matched by 28 fills; there are no open or pending orders, and this patrol placed none.

## Decisions at 08:32:10Z, all `skipped`

- GLD-momentum-lookback30-threshold0 "already at target"
- IWM-mean_reversion-entry1-5-period10 "no entry signal"
- AAPL-trend-fast10-slow20 "already at target"
- XMRUSD-mean_reversion-entry2-period30 "no entry signal"
- GLD-momentum-lookback30-threshold0-02 "already at target"