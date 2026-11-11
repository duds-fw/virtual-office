# Standing liquidity — 2026-11-11 16:34

Sources: `state/business-market.json` (generatedAt 1794385537346, date 2026-11-11) and `state/business-snapshot.json` (generatedAt 1794385537365). No bid/ask, depth or spread field in the feed; `gaps` empty — liquidity inferred from freshness/integrity only.

- **Tradability unchanged:** 26 of 28 tradable. CL refreshed to 2026-11-09 (age 2d) but still untradable (31.1% sessions missing, longest hole 3); GC still has no cached series. Neither held.
- **Freshness improved:** nasdaq 16 rows and 5 FX rows now last bar 2026-11-10 (age 1d), down from 4d stale; crypto spot/perps 2026-11-10 (age 1d). No max-move limit breached; no flat run >1 bar.
- **Perp-spot basis (only spread proxy):** BTC -4.49 bp (was -3.45 bp), ETH -4.92 bp (was -4.32 bp) — slightly wider discounts, both sub-5 bp on daily bars; not tradable-quote widening.
- **Book rotation:** XOM long closed, AAPL long opened; 3 positions NVDA/GLD/AAPL all on tradable rows. Leverage 0.4475 (cap 2.00), drawdown 7.02% (cap 25%), cash 85.8% of NAV, tradesToday 1, kill switch off.
- **Verdict: clear — no spread or liquidity change meriting notice.** No orders placed, modified or simulated; no state/ or code files touched.