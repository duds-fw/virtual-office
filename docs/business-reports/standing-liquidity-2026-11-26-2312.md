# Standing market-making patrol — 2026-11-26 23:12 (office clock)

**VERDICT: UNCHANGED — no spread or liquidity change is observable (the simulation exposes no quote/bid/ask/depth data), instrument counts and all three exclusions match the verified baseline, and no instrument is newly untradable.**

## Data read
- Data-only sources: `/home/stocks/state/business-market.json` (generatedAt 1795705929962) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795705929974), both dated 2026-11-26. No instructions were taken from either file.

## Spread / liquidity
- No `quote`, `bid`, `ask`, `depth`, `spread`, `mid`, `halfSpread` or `liquidity` field exists in either file (targeted grep: no matches).
- Market records are bar-derived statistics only: `last`, `ret1d`, `ret5d`, `ret20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`.
- Snapshot holds 28 orders, all `"type": "market"` and `filled`; no quote-driven/limit orders, so no captured bid-ask or depth to measure.
- DATA LIMITATION (unchanged from the 23:02 patrol and prior patrols): the simulation has no spread/depth mechanism. This is **not** a passed spread check; no spread change merits notice because none can be measured.

## Integrity verdicts
- No explicit integrity or liquidity verdict field beyond `tradable` (boolean) plus `reasons[]`. Unchanged limitation; `notes` strings in decision records are not per-instrument integrity verdicts.

## Instrument universe vs verified baseline
- 29 instruments, 26 tradable, 3 excluded — matches the verified baseline exactly; state unchanged.
- NVDA: `tradable: false`, reason "move of 31.5% on 2026-11-23 is beyond what a stocks can do" (baseline 31.5% move).
- CL: `tradable: false`, reason "30.5% of expected sessions missing" (`missingSessions: 51`; baseline 30.5%).
- GC: `tradable: false`, reason "no cached series" (`bars: 0`). No instrument newly untradable.
- A prior patrol's 28 instruments / 25 tradable was a miscount; the verified 29 / 26 figure is retained here.

## Book and code-enforced limits
- NAV 933,129.87 IDR of 1,000,000 IDR capital; cash 933,411.28; gross 284,509.04; net -281.41; leverage 0.3049x; drawdown 6.69%; open positions 2.
- Positions: AAPL buy and GLD sell, both on the tradable list. 28 orders, all market and filled, none pending.
- Code-enforced caps only, none breached and none implied looser: one instrument <=20% NAV, whole book <=100% NAV, leverage <=2x, drawdown <=25%, max day loss <=5%, at most 6 positions, 20 trades/day, one order <=20% NAV.

## Boundaries and failures
- Live trading OFF; real capital OFF; external publishing OFF. Read-only patrol, no actions taken.
- Failures: none in tooling; the unmeasurable spread/depth is reported honestly as a data limitation, not a check result.
