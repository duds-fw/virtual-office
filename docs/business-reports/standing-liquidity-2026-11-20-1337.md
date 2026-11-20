# Standing Liquidity & Spread Patrol — 2026-11-20 13:37

**Verdict: clear — no spread or liquidity change to report.** Neither source file carries a bid/ask spread, depth or other liquidity figure, so no spread/liquidity movement is evidenced; none is inferred or imported from other sources.

## Coverage (counted directly from the files)
- Instruments: **28** total — **26** `tradable: true`, **2** `tradable: false`.
- Orders: **24** recorded; all **24** `status: filled`. No refused or rejected order appears in the file.
- Fills: **24** recorded (one per filled order).
- `risk.tradesToday: 0`; snapshot date `2026-11-20`.

## Non-tradable instruments (exact recorded reason)
- `CL` (futures, alphavantage): `tradable: false` — reason **"30.4% of expected sessions missing"** (49 missing sessions, longest hole 3).
- `GC` (futures, alphavantage): `tradable: false` — reason **"no cached series"** (bars 0).

## Fills / refusals today
- **No fill dated 2026-11-20.** The 24 recorded fills carry `at` timestamps no later than `1795066166153`, all before the snapshot `generatedAt` (`1795153030724`), and `risk.tradesToday` is `0`.
- **No refusals:** no refused/rejected order or status is present in the snapshot.

No order was placed by this patrol. All claims trace to `business-market.json` and `business-snapshot.json` (both dated 2026-11-20).
