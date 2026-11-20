# Standing Liquidity & Spread Patrol — 2026-11-20 10:37

Owner: mm (Market Making). Evidence: only `state/business-market.json` and `state/business-snapshot.json` (both `date: 2026-11-20`). No order placed.

**Spread / liquidity figures:** Neither file records a bid/ask spread, depth or any liquidity metric (no such field exists in either), so no spread figure is reported — there is none in the files. Market `gaps: []`.

**`tradable=false` instruments (exact reasons):**
- `CL` (futures/commodity, alphavantage): "30.4% of expected sessions missing" (49 missingSessions, longestHole 3, bars 112, last 96.88, to 2026-11-19).
- `GC` (futures): "no cached series" (bars 0).
- All others: `tradable=true`, `reasons: []`.

**Fills / refusals today (2026-11-20):** None. All 24 orders show `status: "filled"` — no refused/rejected entries — and `risk.tradesToday: 0`. Newest fill `fil_mwn41qbt002` (IWM sell) `at: 1795066166153` is ~21 h before snapshot `generatedAt: 1795142230704`, so it predates today. Open positions: 1 (AAPL).

No spread/liquidity *change* can be established: the files give one snapshot, no earlier comparison point.
