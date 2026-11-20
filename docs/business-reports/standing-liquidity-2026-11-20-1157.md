# Standing Liquidity & Spread Patrol — 2026-11-20

Role: Market Making (mm). File-only patrol; no orders placed. Evidence: `state/business-market.json` (generatedAt 1795147030675) and `state/business-snapshot.json` (generatedAt 1795147030692).

## Spreads / liquidity
Clear — no change to report. Neither file contains any spread, bid, ask, or liquidity field, so no spread/liquidity figure is recorded and none can be stated or compared. This is "no figure in the files," not a claim that spreads were stable.

## Non-tradable instruments (tradable=false)
- **CL** — futures/commodity, provider alphavantage. Exact reason: "30.4% of expected sessions missing" (missingSessions 49, longestHole 3; business-market.json:619-627).
- **GC** — futures, provider alphavantage. Exact reason: "no cached series" (bars 0; business-market.json:629-637).

All other 26 listed instruments (28 total, 2 flagged above) are `tradable: true` with empty `reasons`.

## Fills / refusals today (2026-11-20)
None. The latest recorded fill is `fil_mwn41qbt002` (IWM sell) at `at: 1795066166153` — about 22.5 h before the snapshot's generatedAt, i.e. 2026-11-19 (snapshot:741-750). `risk.tradesToday` is 0 (snapshot:1019). Every order carries `status: "filled"` (snapshot:40-734); no refused/rejected status appears anywhere. The `decisions` array lists two `action: "skipped"` entries — IWM "no entry signal" and AAPL "already at target" — which are skips, not refusals (snapshot:2221-2234).
