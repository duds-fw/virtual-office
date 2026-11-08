# Standing liquidity — 2026-11-09 05:55

Liquidity clear: no liquidity event or spread anomaly (market feed has tradability/integrity and session fields only; no spread quotes/depth).

- CL: untradable — last bar 2026-11-03 is 6 days stale, 45 missing sessions (31%).
- GC: untradable — no cached series.
- Other 26 instruments: tradable (10 missing sessions, max hole 1 day, 3-day staleness).
- Quote-gap alert: none (gaps[] empty in business-market.json).

Verdict: clear, with CL and GC flagged untradable.