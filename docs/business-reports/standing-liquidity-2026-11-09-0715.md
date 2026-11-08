# Standing liquidity — 2026-11-09 07:15

- CL (futures, Alpha Vantage, USD): untradable — last bar 2026-11-03 is 6 days old (ageDays 6), 31.0% of expected sessions missing (45 of ~145), longest hole 3 sessions; only 100 bars from 2026-06-12 to 2026-11-03; last close 95.62.
- GC (futures, Alpha Vantage, USD): untradable — no cached series (bars 0); all other fields unavailable.
- 26 of 28 instruments are tradable (equities 8, ETFs 6, indices 2, FX 5, crypto spot 3, crypto perpetuals 2); excluded: CL and GC.
- Gaps: none — `gaps: []` in business-market.json.
- Account liquidity: NAV 942,086.59 IDR, cash 803,751.66 IDR (85.3% of NAV), gross exposure 425,638.53 IDR, net 138,334.93 IDR, leverage 0.452 (limit 2.0), open positions 3 of 6, drawdown 5.79% (limit 25%), realised PnL -23,689.54 IDR, fees 3,275.90 IDR; capital base 1,000,000 IDR.
- Verdict: liquid and trade-ready — 26 instruments available with no data gaps; cash covers ~85% of NAV and leverage sits at 0.45; CL and GC must stay out of any new book until their series are refreshed (CL is 6 days stale with 31% missing sessions; GC has no cached series).
