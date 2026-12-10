# Standing data-integrity patrol (2026-12-11)

- Untradable/suspicious (from business-market.json, generatedAt 1796926719538):
  - GC (futures, alphavantage, USD): tradable false, reasons ["no cached series"], bars 0. Action: refresh/fetch series before considering tradable.
  - CL (futures, alphavantage, USD): tradable false, reasons ["30.9% of expected sessions missing"] (bars 125, 2026-06-12→2026-12-09, missingSessions 56, longestHole 3). Data gaps/suspicious coverage; not tradable per report.
- Others: all listed equities/ETFs/indices/FX/crypto/perps show tradable true (some notes like missingSessions counts on equities/FX are present but marked tradable with no reasons). No other instruments flagged untradable/suspicious.
