# Standing Liquidity & Spread Patrol — 2026-11-20

Between-intake patrol. Evidence: `state/business-market.json` and `state/business-snapshot.json` (both `date: 2026-11-20`). No order placed.

## Spreads / liquidity
Neither file records a spread, liquidity, bid/ask or depth figure — only last prices, returns, `maxMovePct`, `missingSessions`, `ageDays`. No spread/liquidity change can be reported; none is present, none invented.

Non-tradable (market.json):
- **CL** (futures/alphavantage): `tradable=false` — reason `"30.4% of expected sessions missing"` (`missingSessions` 49, `longestHole` 3).
- **GC** (futures): `tradable=false` — reason `"no cached series"` (`bars` 0).
All other listed instruments `tradable=true`, empty `reasons`; `gaps` empty.

## Fills / refusals today
- **Fills: none.** `risk.tradesToday = 0`; latest fill `fil_mwn41qbt002` (IWM sell, `at` 1795066166153) predates 2026-11-20.
- **Refusals: none.** No refused/rejected order or refusal field; `promotions`/`demotions` empty. `decisions` = two `skipped` (IWM `"no entry signal"`, AAPL `"already at target"`) — skips, not refusals.

Bottom line: clear — no recorded spread/liquidity change; CL and GC non-tradable on the exact reasons above; no fills, no refusals today.
