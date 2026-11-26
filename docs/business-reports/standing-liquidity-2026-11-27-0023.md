# Standing market-making patrol — 2026-11-27 00:23 (office clock)

VERDICT: CLEAR — no spread or liquidity change merits notice; nothing newly untradable, but spread/depth remain unobservable (unchanged data limitation, not a passed check).

## Scope and baseline
- Data read (DATA only): `/home/stocks/state/business-market.json` (generatedAt 1795710129983) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795710130025).
- Verified baseline (orchestrator-checked this tick; not contradicted): EXACTLY 29 instruments, 26 tradable, 3 excluded — NVDA (31.5% move), CL (30.5% missing sessions), GC (no series) — `gaps: []`.
- Counting correction: a prior patrol recorded 28/25; the verified figures are 29 total / 26 tradable. That earlier count is superseded, not a new market change.

## Spread and liquidity
- No spread/liquidity change merits notice this tick; no widening, drying up, or new gap is evidenced in the data.
- DATA LIMITATION (unchanged from prior patrols): instrument records carry no `quote`, `bid`, `ask`, `spread`, or `depth` fields. This is NOT a passed spread check — it is an absence of observable data. No spread mechanism is claimed; the simulation does not expose one.
- Instrument fields present are limited to `last`, `ret1d/5d/20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`, `tradable`, `reasons`.

## Integrity and tradability
- Integrity verdicts: no explicit integrity field exists beyond `tradable` and `reasons`; no separate integrity signal was available to check.
- No instrument newly untradable: the same 3 exclusions (NVDA, CL, GC) are the only `tradable: false` records, each with a stated reason. No fourth name flipped this tick.

## Book and risk snapshot
- Snapshot: 28 orders, all `type: market`, 0 refusals (`refusalCount: 0`), 0 trades today, 5 skipped decisions; NAV 933,129.87, cash 933,411.28, gross 284,509.04, leverage 0.3049x, drawdown 6.687%, 2 positions, killSwitch false.
- Positions: AAPL (buy) and GLD (sell); risk `tradesToday: 0`.
- Code-enforced limits only (no looser interpretation): one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Current exposure (0.3049x leverage, 6.687% drawdown) sits inside these.

## Boundaries and failures
- Boundaries unchanged: live trading OFF, real capital OFF, external publishing OFF.
- Failures this tick: none in the patrol itself; the standing spread/depth data gap is the only limitation and is reported as such.
