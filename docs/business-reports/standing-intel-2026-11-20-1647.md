# Standing Intelligence Refresh — 2026-11-20 16:47

Sources: `state/business-market.json` (`date` 2026-11-20, `generatedAt` 1795164430927) and `state/business-candidates.json` (`date` 2026-11-20, `generatedAt` 1795154863576). Every figure below is taken from those current files.

## Verdict

**DEGRADED — data integrity.** 2 of 28 instruments are untradable (CL, GC), both on data-integrity grounds; `gaps` is empty. No instrument-level coverage gaps are recorded in the source.

## Instrument coverage

- Total instruments: **28**
- Tradable: **26**
- Untradable: **2** — CL and GC (detailed below)
- Gaps verdict: `gaps: []` — no gaps reported in the source.

## Data-integrity verdict — every untradable instrument

- **CL** — untradable. Source reason: "30.4% of expected sessions missing". `missingSessions` 49, `bars` 112, series 2026-06-12 → 2026-11-19.
- **GC** — untradable. Source reason: "no cached series". `bars` 0 — no cached price series.

## Market returns — PER-INSTRUMENT MARKET RETURNS, NOT book P&L

These are per-instrument market returns from `business-market.json`, not trades or losses the office took.

- Worst 1-day return by symbol: **AMZN −3.87%** (`ret1d` −0.038731605288713).
- Worst 20-day return by symbol: **NVDA −31.21%** (`ret20d` −0.31209650817586365).

## Candidate shortlist

`business-candidates.json`: `menuSize` 41, `evaluated` 1107, criteria minSharpe 1 / maxDrawdown 0.25 / minTrades 30 / minOutOfSampleTrades 10 / requireOutOfSampleSharpe 0.5. The shortlist lists 40 candidates; 4 pass all five checks: `AAPL-trend-fast10-slow20`, `IWM-mean_reversion-entry1-5-period10`, `GLD-momentum-lookback30-threshold0`, `XOM-trend-fast10-slow30`. Cross-file note: the shortlist also contains 4 CL strategies, though CL is untradable in `business-market.json`.
