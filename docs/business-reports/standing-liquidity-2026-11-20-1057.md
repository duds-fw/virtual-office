# Standing Liquidity & Spread Patrol — 2026-11-20 (10:57)

Evidence: `state/business-market.json` and `state/business-snapshot.json` (both dated 2026-11-20). File tools only; no order placed.

## Spreads / liquidity
No change to report. Neither file contains a spread, bid/ask, or liquidity figure: the market file carries only per-instrument `last`/returns/bar-integrity fields, and the snapshot carries orders, fills, risk and strategies. No spread or liquidity number is invented.

## Non-tradable instruments (exact reasons)
- `CL` (futures, alphavantage, commodity): `tradable: false` — reason "30.4% of expected sessions missing" (`missingSessions` 49, `bars` 112).
- `GC` (futures, alphavantage): `tradable: false` — reason "no cached series" (`bars` 0).

All other instruments in the market file are `tradable: true` with empty `reasons`; its `gaps` array is empty.

## Fills / refusals today
- `risk.tradesToday = 0`; `risk.killSwitch = false`.
- Every recorded order (24) has `status: "filled"`; no refusal or rejection record exists in the snapshot.
- Latest fill `at` = 1795066166153, earlier than snapshot `generatedAt` 1795143430705 — no fill dated today (2026-11-20).

Trace: market file `instruments[].tradable/reasons`, `gaps`; snapshot `orders[].status`, `fills[].at`, `risk.tradesToday/killSwitch`.
