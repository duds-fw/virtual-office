# Standing liquidity — 2026-11-11 16:48

Sources: `state/business-market.json` (generatedAt 1794386737352, date 2026-11-11) and `state/business-snapshot.json` (generatedAt 1794386737371). No bid/ask, depth or spread field in the feed; `gaps` empty — liquidity inferred from freshness/integrity only.

- **Tradability unchanged:** 26 of 28 tradable. CL still untradable (31.1% sessions missing, longest hole 3, age 2d); GC still no cached series. Neither held.
- **Freshness unchanged:** nasdaq 16 rows + 5 FX rows last bar 2026-11-10 (age 1d); crypto spot/perps 2026-11-10 (age 1d). No max-move limit breached; no flat run >1 bar.
- **Perp-spot basis (only spread proxy):** BTC -4.49 bp, ETH -4.92 bp — unchanged vs 16:34, both sub-5 bp on daily bars; not tradable-quote widening.
- **Book/positions unchanged:** 3 positions NVDA/GLD/AAPL on tradable rows. Leverage 0.4475 (cap 2.00), drawdown 7.02% (cap 25%), cash 85.8% of NAV, tradesToday 1, kill switch off. No new fills since last report.
- **Verdict: clear — no spread or liquidity change meriting notice.** No orders placed, modified or simulated; no state/ or code files touched.