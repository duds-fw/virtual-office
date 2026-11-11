# Market data integrity check — 2026-11-11 (re-check)

**Verdict (re-check):** 26 of 28 instruments checked pass; 2 fail.
Re-check time: 2026-11-11 04:35:37 UTC — the `generatedAt` of the state
snapshot read for this check (`business-market.json`, epoch ms 1794371737323).
This delegate has no wall clock, so the snapshot time is the re-check time.

## Instruments that must not be traded today (tradable: false)

| Symbol | Recorded reason(s) | Tradable today? |
|---|---|---|
| CL | 31.1% of expected sessions missing | No — must not be traded |
| GC | no cached series | No — must not be traded |

## Change since the earlier check today

Identical: same 26 of 28 pass, and CL and GC fail with exactly the same
recorded reasons as the earlier check today. Nothing changed.
