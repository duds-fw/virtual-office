# Market Data Integrity Check — 2026-12-14

Scope: routine market data integrity check. Sources: `state/business-market.json`, `state/business-snapshot.json`. Simulated capital only.

## Summary
- Instruments: 50 | Gaps (top-level): 0 | Not tradable: 0 | With reasons/flags: 0 | Stale (>5 days): 0.

## Gaps
- None reported (`gaps: []`).

## Integrity signals (per instrument)
- All 50 instruments marked `tradable: true` with empty `reasons`.
- Missing sessions: 11 instruments show 11 missing sessions with `longestHole=1` (consistent with calendar/holiday gaps, not data breaks). No instrument has longestHole > 3.
- Flat runs: none > 5 bars. No extreme-move breaches flagged (`maxMovePct` within per-instrument limits where present).
- Data age: position instruments age 3 days; no instrument stale > 5 days.

## Position-data check (open positions)
| Symbol | Tradable | Last | Bars | AgeDays | Reasons |
|---|---:|---:|---:|---:|---|
| GLD | true | 340.79 | 314 | 3 | [] |
| IWM | true | 263.25 | 314 | 3 | [] |
| MXNUSD | true | 0.050227 | 295 | 3 | [] |
| CAT | true | 530 | 290 | 3 | [] |
| EEM | true | 57.3 | 290 | 3 | [] |

All held instruments have current bars, are tradable, and carry no integrity reasons.

## Verdict
**PASS.** No market-data gaps, no non-tradable instruments, no stale prices, no integrity flags. Minor calendar missing-session counts (11, hole 1) observed across some names — expected, not a break.

## Action
- Keep the calendar-hole threshold explicit in the market-data integrity rule (treat longestHole<=2 as calendar-normal) so future patrols don't escalate expected weekend/holiday gaps.
