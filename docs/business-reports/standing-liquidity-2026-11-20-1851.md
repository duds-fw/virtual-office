# Standing liquidity & data-integrity patrol — 2026-11-20 18:51

Sources: `/home/stocks/state/business-market.json` (28 instruments) and
`/home/stocks/state/business-snapshot.json` (account, positions, strategies, decisions).

## Instruments checked

| Family (market) | Instruments | Verdict | Last bar / age | Figure carried |
|---|---|---|---|---|
| equities (nasdaq) | AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM | clean, `tradable: true` | 2026-11-18, ageDays 2 | last only (e.g. AAPL 352.45) |
| etfs (nasdaq) | SPY, QQQ, IWM, XLK, XLE, GLD | clean, `tradable: true` | 2026-11-18, ageDays 2 | last only (IWM 270.12) |
| indices (nasdaq) | COMP, NDX | clean, `tradable: true` | 2026-11-18, ageDays 2 | last only |
| fx (frankfurter) | EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | clean, `tradable: true` | 2026-11-19, ageDays 1 | last only |
| crypto (binance) | BTCUSDT, ETHUSDT, SOLUSDT | clean, `tradable: true` | 2026-11-18, ageDays 2 | last only |
| futures — crypto perp | BTCUSDT-PERP, ETHUSDT-PERP | clean, `tradable: true` | 2026-11-18, ageDays 2 | last only |
| futures (alphavantage) | CL | **flagged** — "30.6% of expected sessions missing", `tradable: false` | 2026-11-18, ageDays 2; 111 bars, 49 missing sessions, longestHole 3 | last 98.85 |
| futures (alphavantage) | GC | **flagged** — "no cached series", `tradable: false`, bars: 0 | none | none |

## Findings that merit notice

1. **No spread, volume or liquidity figure exists anywhere in `business-market.json`.** A search for spread, volume, liquidity, bid, ask and depth returns no match. The file carries only bar-derived statistics (`last`, `ret1d/5d/20d`, `maxMovePct`, `bars`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`). Spread cost for the desk's ~140,000 IDR orders therefore cannot be assessed from these files; the snapshot adds nothing either, since every fill is a single `market` order at one `priceIdr` with no second price.
2. **Two flagged instruments, both unusable and both untraded**: CL and GC. GC has no series at all; CL's only strategy (`CL-mean_reversion-entry1-period10`) is `research`, never promoted, and its validation result is `fail`.
3. **No instrument is staler than the pack.** The fx block is one day fresher (2026-11-19, ageDays 1); every other instrument sits at ageDays 2. The 10 missing sessions / longestHole 1 shared by all nasdaq instruments is uniform, not an outlier.
4. **The open position sits in a clean instrument.** AAPL long, 140,194.68 IDR (15.02% of NAV 933,543.73; gross and net equal, leverage 0.1502, unrealised −652.70 IDR) is `tradable: true` with `reasons: []` and last 352.45. It is inside both `maxPositionPct` 0.2 and the 20% per-order cap (~186,708 IDR). The two promoted strategies, AAPL-trend-fast10-slow20 and IWM-mean_reversion-entry1-5-period10, are both in clean instruments, and today's two desk decisions were both `skipped`.

**Verdict: nothing needs action before the next scheduled intake — the two flagged instruments (CL, GC) are already untradable and unheld; the one gap to raise is that spread/volume data is absent from the market file, so liquidity for the desk's order sizes remains unmeasured.**
