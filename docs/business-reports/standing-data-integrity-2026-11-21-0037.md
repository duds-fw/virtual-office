# Standing data-integrity patrol — 2026-11-21 00:37

Source of truth: `state/business-market.json` (its `date` field is `2026-11-20`, `generatedAt` is `1795192630726`, i.e. 2026-11-21 00:37:10 UTC+8) for instrument coverage, returns and the top-level `gaps`; `state/business-snapshot.json` (`date` `2026-11-20`, `generatedAt` `1795192630756`) for limits, orders and promotion events. No historical comparison, no other source; source wins over any prior report. This is a re-read of the fresh snapshot: market `generatedAt` has advanced from `1795192530723` (snap `1795192530756`) in the prior tick to `1795192630726` (snap `1795192630756`), about 10 minutes, with all coverage, return and limit figures below unchanged. Candidates `generatedAt` is unchanged at `1795177064516`. Note honestly that both sources' own `date` fields remain `2026-11-20` while this report is dated 00:37 UTC+8 on 2026-11-21; the `generatedAt` advance marks the tick boundary.

## Summary
- Instruments: 28 — tradable 26, NOT tradeable 2.
- Data-integrity verdict (top-level `gaps`): `[]` — empty; no gaps recorded. Verdict NORMAL, NOT DEGRADED (editorial verdict; there is no literal verdict field).
- The two untradables are PRE-EXISTING standing exclusions, not a new degradation event. No symbol changed tradability since the baseline.

## Instrument coverage (28)
- Equities 8 (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM); ETFs 6 (SPY, QQQ, IWM, XLK, XLE, GLD); indices 2 (COMP, NDX); FX 5 (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD); crypto spot 3 (BTCUSDT, ETHUSDT, SOLUSDT); crypto perpetuals 2 (BTCUSDT-PERP, ETHUSDT-PERP) — all 26 `tradable: true`, empty `reasons`.
- Futures/commodity 2: CL, GC — `tradable: false` (detailed below).
- Bar coverage by provider: nasdaq 299 bars (2025-09-15 → 2026-11-19), frankfurter 303, binance 1010, binance_perp 1010; CL 112; GC 0. All dated series end 2026-11-19, `ageDays` 1.

## Non-tradeable instruments (enumerated from .instruments[])
- `CL` (futures / commodity, alphavantage): `tradable: false`. Reason recorded exactly: "30.4% of expected sessions missing". Supporting figures: `bars` 112, `missingSessions` 49, `longestHole` 3, `ageDays` 1. -> untradable / suspicious (excess missing sessions).
- `GC` (futures, alphavantage): `tradable: false`. Reason recorded exactly: "no cached series". Supporting figure: `bars` 0. -> untradable (no series).

Both are PRE-EXISTING standing exclusions in this snapshot, not a new degradation event.

## Market-return extremes — MARKET RETURNS, NOT BOOK P&L
These are per-instrument price returns from the market feed, not the paper book's realised or unrealised P&L. No position, NAV or trade figure is implied.
- Worst 1-day market return: `AMZN` `ret1d` = -0.038731605288713 = **-3.87%**.
- Worst 20-day market return: `NVDA` `ret20d` = -0.31209650817586365 = **-31.21%**.
- The 1-day tape is broadly negative across equities, ETFs and indices; FX and crypto spot/perpetuals are mostly negative. All moves remain inside per-instrument `maxMoveLimitPct`.

## Liquidity
No live quote, spread, depth or volume is present in this snapshot. Liquidity is assessed by the bar-continuity proxy only (`missingSessions`, `longestHole`, `longestFlatRun`). On that proxy all 26 tradable instruments are continuous; only CL breaches it (49 missing sessions, longest hole 3), which is already excluded.

## Hard limits — all 10 UNCHANGED, none loosened
All ten standing `risk.limits` fields are UNCHANGED this patrol; none loosened: `maxPositionPct` 0.2, `maxGrossExposurePct` 1, `maxLeverage` 2, `maxDrawdownPct` 0.25, `maxDailyLossPct` 0.05, `maxOpenPositions` 6, `maxDailyTrades` 20, `maxOrderNotionalPct` 0.2, `minNotionalIdr` 5000, `killSwitchFile` risk-kill-switch. Per-instrument `maxMoveLimitPct` from the source (0.3 equities/ETFs/indices, 0.05 FX, 0.5 crypto spot/perpetuals, 0.2 CL) is likewise UNCHANGED; none loosened. No limit was touched by this patrol. Orders 26 / fills 26; `risk.killSwitch` false.

## Suspicious / changed
No other instrument is flagged. All 26 remaining instruments carry `tradable: true` with an empty `reasons` list. Nothing else in this snapshot became untradable or suspicious. The snapshot's `promotions` and `demotions` arrays are both `[]` — no promotion or demotion event was recorded this tick; the only timestamp movement is a re-validation refresh on already-promoted strategies (AAPL `promotedAt` `1795192630526`, IWM `1795192630530`, XOM `1795192630536`; GLD retained at `1795154863611`), which changes neither tradability nor coverage. Top-level `gaps` remains empty; verdict stands NORMAL.

## Action
Patrol only. No order placed this tick. Nothing promoted. No remediation order issued. No limit loosened. No code, board or commit action required.

Boundaries: live trading OFF, real capital OFF, external publishing OFF. This office is not a licensed broker, investment adviser or fund manager.

Verdict: NORMAL — data-integrity coverage complete.
