# Standing Liquidity Patrol - 2026-11-20 09:37

Role: Market Making (mm). Evidence: business-market.json, business-snapshot.json only.

CLEAR: neither file contains a bid, ask, spread or liquidity figure, so no spread/liquidity change is reportable and none is inferred.

- Fills/refusals today: none on 2026-11-20. risk.tradesToday = 0; all 24 orders have status "filled" (no refused/rejected/cancelled). Latest fills[].at = 1795066166153, before snapshot generatedAt 1795138630703.
- Not tradable (exact reasons, market.json):
  - CL (futures, alphavantage): "30.4% of expected sessions missing" (49 missingSessions).
  - GC (futures, alphavantage): "no cached series" (0 bars).
- Other 26 instruments: tradable true, reasons [].

No order placed by this patrol.
