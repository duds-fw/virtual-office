# Standing Liquidity Patrol — 2026-11-20 15:57

**Verdict: CLEAR — no gaps, 26/28 instruments tradable, all hard limits unchanged.**

Source timestamp: `generatedAt` market `1795161430802`, snapshot `1795161430833` (2026-11-20T07:57:10.8Z ≈ 15:57 local UTC+8). Source `date`: `2026-11-20`.

## Instrument coverage
- Count: **28** instruments; **26 tradable**; `gaps` verdict: **empty** (`gaps: []`).

## Untradable instruments (2)
- **CL** (futures/commodity, alphavantage): reason `"30.4% of expected sessions missing"` — source fields `bars: 112`, `missingSessions: 49`, `tradable: false`.
- **GC** (futures, alphavantage): reason `"no cached series"` — source fields `bars: 0`, `tradable: false` (no price series cached).

## Worst returns
Per-instrument market returns from `business-market.json`, **not** book P&L.
- Worst 1d: **AMZN**, `ret1d: -0.038731605288713` = **-3.87%**.
- Worst 20d: **NVDA**, `ret20d: -0.31209650817586365` = **-31.21%**.

## Hard limits — UNCHANGED
From `business-snapshot.json` → `risk.limits`: `maxPositionPct 0.2`, `maxGrossExposurePct 1`, `maxLeverage 2`, `maxDrawdownPct 0.25`, `maxDailyLossPct 0.05`, `maxOpenPositions 6`, `maxDailyTrades 20`, `minNotionalIdr 5000`, `maxOrderNotionalPct 0.2`; `killSwitch: false`. No limit loosened.
