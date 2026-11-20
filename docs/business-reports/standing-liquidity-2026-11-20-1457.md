# Standing Liquidity Patrol — 2026-11-20

Generated: date `2026-11-20`; snapshot `generatedAt` = 1795157830961, market `generatedAt` = 1795157830929.
Sources: `state/business-snapshot.json`, `state/business-market.json` (sole authority).

## 1. Data-integrity verdict
`gaps: []` — no declared gaps. 28 instruments; 26 tradable, 2 untradable:
- `CL` — "30.4% of expected sessions missing" (49 missingSessions, longestHole 3).
- `GC` — "no cached series" (bars 0).

All others `tradable: true` with `reasons: []`.

## 2. 1-day return distribution
27 of 28 carry `ret1d`; `GC` has none (no cached series). Of the 27: 26 negative, 1 positive.
- Lowest: `AMZN` -0.038731605288713 (-3.87%).
- Highest (only positive): `EURUSD` +0.002188183807439792 (+0.22%).
- Near-flat: `SGDUSD` -0.00006447868979297944.

## 3. maxMovePct vs maxMoveLimitPct sanity check
Every instrument with a measured `maxMovePct` sits below its `maxMoveLimitPct` — no breaches. Limits (UNCHANGED): 0.3 equities/ETFs/indices, 0.05 FX, 0.5 crypto and perps, 0.2 CL. `GC` has neither field. Highest limit utilisation: `MSFT` 0.1551/0.3 (51.7%), then `JPYUSD` 0.0256/0.05 (51.2%) and `AMZN` 0.1532/0.3 (51.1%). All under 52% of limit.

## 4. Kill switch / tradesToday
`risk.killSwitch: false` (file `risk-kill-switch` not triggered). `risk.tradesToday: 2` of `maxDailyTrades: 20` — 10% used, 18 remaining.

Hard limits UNCHANGED: maxPositionPct 0.2; maxGrossExposurePct 1; maxLeverage 2; maxDrawdownPct 0.25; maxDailyLossPct 0.05; maxOpenPositions 6; maxDailyTrades 20; minNotionalIdr 5000; maxOrderNotionalPct 0.2. Current leverage 0.4493, drawdownPct 0.0683, openPositions 3 — all inside limits.
