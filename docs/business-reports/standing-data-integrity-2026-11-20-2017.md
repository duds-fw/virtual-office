# Standing data-integrity patrol — 2026-11-20 20:17

Source of truth: `state/business-market.json` only (its `date` field is `2026-11-20`, `generatedAt` is `1795177064607`). No historical comparison, no other source; source wins over any prior report.

## Summary
- Instruments: 28 — tradable 26, NOT tradeable 2.
- Data-integrity verdict (top-level `gaps`): `[]` — empty; no gaps recorded. Verdict NORMAL, NOT DEGRADED.

## Non-tradeable instruments (enumerated from .instruments[])
- `CL` (futures / commodity, alphavantage): `tradable: false`. Reason recorded exactly: "30.4% of expected sessions missing". Supporting figures: `bars` 112, `missingSessions` 49, `longestHole` 3, `ageDays` 1. -> untradable / suspicious (excess missing sessions).
- `GC` (futures, alphavantage): `tradable: false`. Reason recorded exactly: "no cached series". Supporting figure: `bars` 0. -> untradable (no series).

Both are PRE-EXISTING standing exclusions in this snapshot, not a new degradation event.

## Suspicious / changed
No other instrument is flagged. All 26 remaining instruments carry `tradable: true` with an empty `reasons` list. Nothing else in this snapshot became untradable or suspicious.

## Action
Patrol only. No order placed. Nothing promoted. No limit loosened.
