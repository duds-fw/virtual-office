# Standing Liquidity Patrol — 2026-10-30 16:37

Source: `state/business-market.json` (generatedAt 1793349404411) and `state/business-snapshot.json` (generatedAt 1793349404428).

- Universe unchanged: 26/28 tradable; CL and GC untradeable (`bars: 0`, "no cached series"), no position held.
- Data gaps unchanged: equity/ETF/index missingSessions 10 (hole 1); FX missing 6 (hole 2); crypto + perps missing 0; top-level `gaps: []`.
- Held (JPM, XOM, XLE, NVDA, GLD) all `tradable: true`; 5 open positions.
- Spread proxy widened vs 16:06: BTCUSDT-PERP 78,107.80 vs BTCUSDT 78,152.65 (-0.057%, was -0.041%); ETHUSDT-PERP 2,232.92 vs ETHUSDT 2,234.20 (-0.057%, was -0.022%); no bid/ask, depth, funding or fee fields exposed.
- Account unchanged: NAV 1,616,623.36 IDR; cash 417,499.29 (25.8%); gross 1,199,124.07 (74.2%); leverage 0.742; drawdown 0.0014%; trades 20/20 (saturated).
- Notice: perp-spot basis widened ~1.6–3.5 bps on a crypto rally, now ~5.7 bp both; no held name untradeable, no limit bind, no instrument liquidity impairment; daily trade quota saturated.