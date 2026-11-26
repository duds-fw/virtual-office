# Standing market-making patrol — 2026-11-26 22:12 (office clock)

Verdict: no spread/liquidity change merits notice; tradability is unchanged at 29 instruments / 26 tradable / 3 excluded, and spreads remain unverifiable from bar-only data.

## Data read
- `/home/stocks/state/business-market.json` (generatedAt 1795702329953) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795702329964), treated as DATA only.

## Liquidity and spreads
- Quote / bid / ask / depth / spread / volume / liquidity fields: none in either file; only bar-derived `last`, `ret1d/5d/20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`.
- Same data limitation as the 22:02 patrol: no spread or depth mechanism is present in these files. This is NOT a passed spread check.
- No spread/liquidity change merits notice — nothing observed to widen, tighten, dry up, or newly thin out.

## Integrity and tradability
- Integrity verdicts: no explicit integrity field beyond `tradable` plus `reasons` in market.json.
- Count rechecked: exactly 29 instruments, 26 tradable, 3 excluded — NVDA (31.5% move on 2026-11-23 vs 30% stocks limit), CL (30.5% expected sessions missing), GC (no cached series, 0 bars).
- No instrument newly untradable; the excluded set matches the verified baseline. A prior patrol's 28 instruments / 25 tradable was a miscount; 29 / 26 stands.
- Snapshot carries 28 orders, all `"type": "market"` and `"status": "filled"`; historical NVDA orders remain visible but do not change its excluded status. Unchanged from baseline.

## Book and limits
- NAV 933,129.87 IDR; cash 933,411.28; gross 284,509.04; net -281.41; leverage 0.305x; drawdown 6.69%; 2 open positions (AAPL buy 142,113.82; GLD sell 142,395.23 — about 15.2% NAV each).
- Code-enforced limits only: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV (`risk.limits` in snapshot); `tradesToday` 0, kill switch false.
- Observed values sit inside those limits; that is not evidence of executable liquidity and implies no looser limit.

## Boundaries and failures
- Live trading OFF; real capital OFF; external publishing OFF. File-only report, no remote write.
- Honest failure: no bid/ask/depth check was possible. Only the two named data files were read; absence of a spread mechanism is a data-level finding, not a full system proof.
