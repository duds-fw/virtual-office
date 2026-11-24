# Market data integrity check — 2026-11-25

**Source:** `/home/stocks/state/business-market.json` (date 2026-11-25, generatedAt 1795561329845; `gaps: none`). 29 instruments: **26 tradable, 3 failed**. Read-only: no configuration was changed.

## Instruments that fail and may not be traded today

| Symbol | Market | Bars | Last | Exact persisted reason | Measure behind it | Trade today? |
|---|---|---:|---:|---|---|---|
| NVDA | equities | 301 | 165.05 | `"move of 31.5% on 2026-11-23 is beyond what a stocks can do"` | `maxMovePct` 0.3148 on 2026-11-23 vs `maxMoveLimitPct` 0.30 for stocks | **No — `tradable: false`** |
| CL | futures | 114 | 97.93 | `"30.9% of expected sessions missing"` | 51 missing sessions, longest hole 3, of a 114-bar series | **No — `tradable: false`** |
| GC | futures | 0 | — | `"no cached series"` | 0 bars, no date range, no returns | **No — `tradable: false`** |

All three stay out of the tradable universe. NVDA's +31.48% one-day print is a data-integrity flag, not an opportunity; CL's 30.9% hole is well above the one-tenth missing-session allowance; GC has no series to measure at all. No strategy on those symbols may be promoted, validated or given risk while the feeds remain in this state.

## Instruments that pass

The other 26 instruments carry `tradable: true` with empty reason lists. Equities, ETFs and indices have 301 bars each with 10 missing sessions (about 3% of the series), a longest hole of 1 and a two-day feed age to 2026-11-23; FX has 306 bars with 6 missing sessions and a longest hole of 2; the three spot crypto pairs have 1,014 bars and XMRUSD 722 bars with zero missing sessions. The uniform 10/6-session gaps across whole families look like provider calendars rather than symbol-specific feeds, and none breaches the stated thresholds.

**Verdict: FAIL — 3 of 29 instruments are not tradable today (NVDA, CL, GC). Report only; no configuration changed.**

Read-only check: no state changed, no order placed; simulated book only, live trading and real capital off.
