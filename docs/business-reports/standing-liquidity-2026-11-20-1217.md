# Standing Liquidity and Spread Patrol - 2026-11-20

Scope: gap patrol between scheduled intakes. Evidence limited to:
/home/stocks/state/business-market.json
/home/stocks/state/business-snapshot.json

## Spread / liquidity
Neither file contains a bid, ask, spread, or liquidity/depth figure - only last prices, returns, max-move limits and data-integrity stats. No spread or liquidity change is recorded and none is inferred. No order placed; no limit treated as looser than recorded.

## Tradable universe
28 instruments in business-market.json: 26 tradable=true, 2 tradable=false.
- CL (futures/commodity): reason "30.4% of expected sessions missing" (bars 112, missingSessions 49, to 2026-11-19).
- GC (futures): reason "no cached series" (bars 0).

## Fills / refusals today
Snapshot risk.tradesToday = 0, so no trades today. All 24 listed orders carry status "filled"; no refused/rejected status appears in the file. Newest recorded fill at 1795066166153 (2026-11-19), not today.
