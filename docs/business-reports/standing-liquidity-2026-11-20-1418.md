# Standing Liquidity / Market-Making Patrol — 2026-11-20

**Date:** 2026-11-20 · **generatedAt:** 1795155430875 (market) / 1795155430888 (snapshot)
Sources: `state/business-market.json` (lines 2–3), `state/business-snapshot.json` (lines 2–3). All bars through 2026-11-19, ageDays 1.

## Coverage
28 instruments listed; **26 tradable, 2 untradable**. By market: equities 8, etfs 6, indices 2, fx 5, crypto 3, futures 4. Top-level `gaps` is empty (`business-market.json:640`), but per-instrument integrity flags below warrant notice — **not a clear report**.

## Untradable symbols / data-integrity gaps
- **CL** (futures, alphavantage) — `tradable:false`; 112 bars, **49 missing sessions = "30.4% of expected sessions missing"**; longest hole 3 (`:604–627`).
- **GC** (futures, alphavantage) — `tradable:false`; **0 bars, "no cached series"**, and no `assetClass` field (`:629–638`).
- Background (all still tradable): equities/etfs/indices each 299 bars with 10 missing sessions; fx 303 bars with 6 missing sessions; crypto and perps 1010 bars with 0 missing. No other symbol breaches these norms.

## Notable price moves / spreads
- **NVDA ret20d −31.2%** (`:63`) is the standout, with ret5d −12.2% (`:62`); largest 1-day declines cluster in equities (AMZN −3.9%, GOOGL −3.5%, NVDA −3.3%, META −3.3%).
- Broad crypto drawdown: SOLUSDT −24.1%, ETHUSDT / ETHUSDT-PERP −21.7%, BTCUSDT / BTCUSDT-PERP −19.9% over 20d; SOLUSDT is the one positive 5d move (+4.1%).
- Few positive 20d outliers: AMZN +2.8%, AAPL +0.3%.
- No `maxMovePct` breaches its `maxMoveLimitPct` (e.g. NVDA 9.3% vs 30%; largest relative use JPYUSD 2.6% vs 5%).
- No bid/ask spread field exists in the source; spot-vs-perp basis is the nearest proxy and is negligible: BTC 61986.73 vs 61959.3 (−0.04%), ETH 1757.32 vs 1756.73 (−0.03%).
