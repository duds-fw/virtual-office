# Standing market-making / liquidity patrol — 2026-11-20 15:17

**VERDICT: CLEAR** — no tradability gap, no working or unsettled order, no hard-limit change.

Sources (sole authority): `state/business-market.json` — `generatedAt: 1795159030896` (07:17:10.896 UTC, derived), and `state/business-snapshot.json` — `generatedAt: 1795159030923` (07:17:10.923 UTC, derived). Both carry `date: 2026-11-20`.

## 1. Quote / tradability coverage
- Instruments: **28**; tradable: **26**.
- Untradable (2), exact reasons from source:
  - `CL` (futures, alphavantage) — `tradable: false`, reason: "30.4% of expected sessions missing".
  - `GC` (futures, alphavantage) — `tradable: false`, reason: "no cached series" (`bars: 0`).
- `gaps`: `[]` (empty) → **gaps verdict: CLEAR** — no unresolved data gap recorded.

## 2. Order / fill liquidity (snapshot)
- Orders **26**, fills **26**; each order `status: filled` with one matching fill by `orderId`.
- All-filled status: **yes — 26/26**. Working/open quotes: **0**. Unsettled orders: **0**.
- Largest single order: `ord_mw0eheuq001`, notional **152,374.02 IDR** ÷ `account.nav` **931,748.83 IDR** = **16.35%** of NAV (computed from source; orders carry no `orderPctOfNav` field).
- Account nav 931,748.83 IDR; `tradesToday: 2`; `killSwitch: false`.

## 3. Hard limits — UNCHANGED
`risk.limits` as recorded in source; none loosened:
`maxPositionPct` 0.2 (20%) · `maxGrossExposurePct` 1 (100%) · `maxLeverage` 2 · `maxDrawdownPct` 0.25 (25%) · `maxDailyLossPct` 0.05 (5%) · `maxOpenPositions` 6 · `maxDailyTrades` 20 · `minNotionalIdr` 5,000 · `maxOrderNotionalPct` 0.2 (20%) · `killSwitchFile` `risk-kill-switch`.
