# Market Data Integrity Check — 2026-11-24

**Source:** `state/business-market.json` (date 2026-11-24). **Scope:** all 29 instruments. No configuration was changed; this is a report only.

## Result

27 instruments pass every integrity check. **2 instruments fail integrity: CL and GC.** Both are already marked `tradable: false` in the source — no failed instrument is marked tradable. **A failed instrument must not be traded today.** They are excluded from valuation and signal generation until the underlying data is repaired; this report does not attempt to repair it.

## Failed instruments

| Symbol | Market / provider | Exact reason(s) given | Tradable today? |
|---|---|---|---|
| **CL** | futures / alphavantage | "30.2% of expected sessions missing" | **No** — `tradable: false` |
| **GC** | futures / alphavantage | "no cached series" | **No** — `tradable: false` |

**CL** has 113 bars spanning 2026-06-12 to 2026-11-20 with 49 missing sessions — 30.2% of expected sessions, far above the 10% ceiling. Its other checks are within limits (longest hole 3 sessions ≤ 5; longest flat run 0; max one-session move 4.27% within its 20% commodity limit; USD; age 4 days), but the missing-session breach alone fails it.

**GC** has `bars: 0` and no from/to, last, or return fields. There is no series to validate at all — "no cached series" — so it cannot be valued or traded.

## Checks verified for the passing 27

- **Freshness:** every passing series ends recently — equities/indices 4 days, FX 1 day, crypto/perps 2 days.
- **Holes:** longest run of missing sessions ≤ 5 everywhere (equities/indices 1, FX 2, crypto 0).
- **Missing fraction:** ≤ 10% everywhere — equities/indices 10 of 300 (~3.3%), FX 6 of 305 (~2.0%), crypto 0.
- **Flat runs:** no series stood still for 10 sessions; maxima observed were 0–1.
- **One-session moves:** all within asset-class limits — stocks/ETF/index ≤ 15.5% vs 30%, FX ≤ 2.6% vs 5%, crypto ≤ 24.4% vs 50%.
- **Currency:** every instrument is quoted in USD or USDT, both valuable in rupiah.

The `gaps` list in the source is empty. No passing instrument has a non-empty `reasons` array, and no failing instrument has `tradable: true`.
