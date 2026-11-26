# Standing market-making patrol — 2026-11-26 19:52 (office clock)

VERDICT: No material spread or liquidity change — the state matches the 19:42 baseline; no action required.

## Scope and evidence
- Sources (data only): `/home/stocks/state/business-market.json` (generatedAt 1795693929933) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795693929945).
- Snapshot carries 28 orders, all `"type": "market"` — unchanged from the verified baseline.

## Spreads and liquidity
- No spread mechanism exists in the simulation: neither file carries `quote`, `bid`, `ask`, `depth` or `spread` fields. Unchanged from 19:42; no spread is claimed or monitorable.
- Only bar-derived statistics are present: `last`, `ret1d/5d/20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`. Unchanged as the sole available proxy.
- Missing-session profile: equities/ETFs/indices 10 each; FX 6 each; crypto and perps 0; CL 51; GC no series. No new gap or liquidity deterioration.
- No spread or liquidity change merits notice.

## Integrity and tradability
- No dedicated `integrity` or `exclusions` block exists in either file; the only verdict-like data is per-instrument `tradable` with `reasons` in market.json.
- Exactly 3 instruments untradable, unchanged from 19:42: NVDA (31.5% move on 2026-11-23 above the 30% stocks cap), CL (30.5% of expected sessions missing), GC (no cached series, 0 bars).
- No instrument newly untradable; the other 26 of 29 instruments remain `tradable: true`.

## Book and code-enforced limits
- NAV 933,129.87; cash 933,411.28; gross 284,509.04; net -281.41; leverage 0.305x; drawdown 6.69%; open positions 2; realized PnL -63,738.22; fees paid 6,919.48.
- Positions: AAPL buy 142,113.82 (15.2% NAV); GLD sell 142,395.23 (15.3% NAV).
- Limits (code-enforced, snapshot lines 1185-1195): one instrument 20% NAV; whole book 100% NAV; leverage 2x; drawdown 25%; max day loss 5%; at most 6 positions; 20 trades/day; one order 20% NAV. Kill switch false; tradesToday 0. No breach.

## Boundaries and failures
- Boundaries unchanged: live trading OFF, real capital OFF, external publishing OFF.
- Failures: none encountered.
