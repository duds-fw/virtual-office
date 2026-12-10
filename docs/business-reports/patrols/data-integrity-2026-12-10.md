# Data-Integrity Patrol — 2026-12-10

**Task:** task_q734oa (Standing data-integrity patrol) | **Owner:** da | **Produced by:** orchestrator (direct; subagent budget exhausted)

## Market data snapshot
- Snapshot date: 2026-12-10 (generatedAt 1796915319497)
- Instruments tracked: 29 | Gaps reported: 0

## Integrity checks
| Check | Result |
|---|---|
| Instrument coverage | 29 instruments across markets (equities/ETFs/FX/crypto/futures as configured) |
| Gap list | 0 gaps |
| Bar availability | 28/29 have bars; 1 instrument has 0 bars |
| Freshness | Snapshot generated 2026-12-10; sample (AAPL 312 bars, 2025-09-15 to 2026-12-09, last 352.27) |

## Issues
1. **GC (futures) — 0 bars, no integrity verdict.** Data missing; instrument not tradable on evidence. (Known gap class; no trade action.)

## Non-issues
- No other missing-bar instruments detected. No stale/missing-session anomalies surfaced in the snapshot summary.

## Recommendation
- **Flag GC for data refresh/fill.** Do not trade GC until bars and integrity verdict are present. Keep standing refresh; no other action.
