# Market data integrity — 2026-11-19

Source: `/home/stocks/state/business-market.json` (`date: 2026-11-19`, `generatedAt: 1795057030663`, 28 instruments, top-level `gaps: []`). Snapshot cross-checked: `/home/stocks/state/business-snapshot.json` `date: 2026-11-19`, `generatedAt: 1795057030681` — dates agree. The file records no per-instrument `integrity`/`stale`/quota field; the verdict is each instrument's `tradable` + `reasons[]`, flags are `missingSessions` / `longestHole` / `ageDays`. All values below are as recorded, none computed. Simulated trading only — no live-broker or real-capital claims.

## 1. Instruments by family (28 checked)

| Symbol | Family | Bars | Last bar | Verdict | Gap / stale flags as recorded |
|---|---|---|---|---|---|
| AAPL | US Equities | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| MSFT | US Equities | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| NVDA | US Equities | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| AMZN | US Equities | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| GOOGL | US Equities | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| META | US Equities | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| JPM | US Equities | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| XOM | US Equities | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| SPY | US ETFs | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| QQQ | US ETFs | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| IWM | US ETFs | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| XLK | US ETFs | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| XLE | US ETFs | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| GLD | US ETFs | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| COMP | Equity Indices | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| NDX | Equity Indices | 297 | 2026-11-17 | tradable | missing 10, hole 1d, age 2d |
| EURUSD | Foreign Exchange | 302 | 2026-11-18 | tradable | missing 6, hole 2d, age 1d |
| JPYUSD | Foreign Exchange | 302 | 2026-11-18 | tradable | missing 6, hole 2d, age 1d |
| GBPUSD | Foreign Exchange | 302 | 2026-11-18 | tradable | missing 6, hole 2d, age 1d |
| SGDUSD | Foreign Exchange | 302 | 2026-11-18 | tradable | missing 6, hole 2d, age 1d |
| AUDUSD | Foreign Exchange | 302 | 2026-11-18 | tradable | missing 6, hole 2d, age 1d |
| BTCUSDT | Digital Assets spot | 1008 | 2026-11-17 | tradable | missing 0, hole 0d, age 2d |
| ETHUSDT | Digital Assets spot | 1008 | 2026-11-17 | tradable | missing 0, hole 0d, age 2d |
| SOLUSDT | Digital Assets spot | 1008 | 2026-11-17 | tradable | missing 0, hole 0d, age 2d |
| BTCUSDT-PERP | Futures | 1008 | 2026-11-17 | tradable | missing 0, hole 0d, age 2d |
| ETHUSDT-PERP | Futures | 1008 | 2026-11-17 | tradable | missing 0, hole 0d, age 2d |
| CL | Futures | 111 | 2026-11-18 | **NOT TRADABLE** | missing 49 (30.6%), hole 3d, age 1d |
| GC | Futures | 0 | not recorded | **NOT TRADABLE** | no cached series; flags not recorded |

## 2. Failures and gaps (reported plainly)

- **CL (Futures, alphavantage) — failed verdict.** `tradable: false`, `reasons: ["30.6% of expected sessions missing"]`, `missingSessions: 49` of `bars: 111`, `longestHole: 3`, series 2026-06-12 → 2026-11-18. Provider-side coverage failure, same kind as the 2026-11-17 check.
- **GC (Futures, alphavantage) — failed verdict.** `tradable: false`, `reasons: ["no cached series"]`, `bars: 0`; no `from`/`to`/`ageDays`/`missingSessions`/`assetClass` recorded. Nothing to price or validate.
- **Recorded gaps in every other family:** all 16 US equities/ETFs/indices carry `missingSessions: 10`, longest hole 1d, age 2d (last bar 2026-11-17); all 5 FX pairs carry `missingSessions: 6`, longest hole 2d, age 1d (last bar 2026-11-18). These are recorded flags, not failed verdicts — each still shows `tradable: true`, `reasons: []`.
- **Staleness:** equities/ETFs/indices stop at 2026-11-17 (`ageDays: 2`) while FX and CL are at 1d and crypto at 2d. The file records no staleness threshold and `reasons[]` is empty for the 26 tradable instruments, so no staleness verdict is raised beyond the recorded `ageDays`.
- **Quota issues:** no quota field is recorded anywhere in the file; nothing to report either way.
- Top-level `gaps: []` — the file's own gap list is empty, yet CL and GC are untradable; the per-instrument `reasons[]` is where the failures appear.

## 3. Verdict

**FAIL — 26 of 28 instruments tradable, 2 failed (CL at 30.6% missing sessions, GC with no cached series).** Both failures sit in the Futures family; US Equities, US ETFs, Equity Indices, Foreign Exchange and Digital Assets spot each show `tradable: true` for every instrument, with the missing-session counts above recorded as flags. Digital Assets spot and both crypto perps are the cleanest family: `missingSessions: 0`. Not verified: the file carries no quota or staleness-threshold field, so those two checks have no recorded verdict to read.
