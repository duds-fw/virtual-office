# Standing Liquidity / Spread Patrol — 2026-11-20 (12:37)

Clear report: no spread or liquidity change merits notice. Neither source
file contains a bid/ask spread, depth or volume figure — `business-market.json`
holds only last price and data-integrity fields — so no spread/liquidity number
is asserted here (none was invented).

## Coverage (business-market.json)
- 28 instruments listed; 26 tradable, 2 flagged `tradable: false`:
  - CL (futures / alphavantage) — reason: "30.4% of expected sessions missing" (line 625).
  - GC (futures / alphavantage) — reason: "no cached series" (line 636).
- The other 26 are `tradable: true` with `reasons: []` (lines 6–603).

## Fills / refusals today
- No fills today: `risk.tradesToday` = 0 (snapshot line 1019). The most recent
  fill, `fil_mwn41qbt002`, has `at` = 1795066166153 (line 749) — ~23 h before
  the snapshot `generatedAt` 1795149430712, i.e. 2026-11-19, not today.
- No refusals: all 24 orders carry `status: "filled"` (snapshot lines 40–717);
  no refused / rejected / cancelled status appears.

No order placed and no recorded limit loosened (`maxMoveLimitPct` as recorded:
0.3 equities/ETFs/indices, 0.05 fx, 0.5 crypto/perps, 0.2 CL).

Sources: /home/stocks/state/business-market.json and
/home/stocks/state/business-snapshot.json (both dated 2026-11-20).
