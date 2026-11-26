# Standing market-making patrol — 2026-11-26 23:52 (office clock)

UNCHANGED — no spread or liquidity change merits notice; the simulation has no quote/depth mechanism, so this is a data limitation, not a passed spread check.

- Scope: data-only read of `/home/stocks/state/business-market.json` and `/home/stocks/state/business-snapshot.json` (orders, positions, NAV); no code, history, tests or state writes.
- Universe: 29 instruments, 26 tradable, 3 excluded — NVDA (31.5% move on 2026-11-23), CL (30.5% missing sessions), GC (no cached series); `gaps: []`. Matches the verified baseline; a prior patrol's 28/25 count was a miscount and is not carried forward.
- Newly untradable: none. The same three exclusions remain, with the same reasons; no tradable instrument flipped.
- Spread/depth fields: no `quote`, `bid`, `ask`, `depth`, `spread` or `liquidity` field in either file. Only bar-derived statistics are present (`bars`, `last`, `ret1d`/`ret5d`/`ret20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`).
- Unchanged from the 23:42 patrol: no spread/depth mechanism exists in this simulation. No spread widening or tightening can be measured; no spread stability is claimed.
- Integrity: no explicit integrity/quality verdict field beyond `tradable` and `reasons`. Those three exclusion reasons are unchanged; there is no separate integrity flag that could have changed.
- Book: NAV 933,129.87 IDR, cash 933,411.28, gross 284,509.04, net -281.41, leverage 0.305x, drawdown 6.69%, realized PnL -63,738.22, fees 6,919.48, 2 open positions (AAPL buy, GLD sell). No liquidity-driven forced change indicated.
- Orders: 28 in the snapshot, all `type: market`, all `status: filled`; unchanged. No limit order book or queued depth exists to inspect.
- Code-enforced limits only: one instrument <=20% NAV, whole book <=100% NAV, leverage <=2x, drawdown <=25%, max day loss <=5%, at most 6 positions, 20 trades/day, one order <=20% NAV. No looser limit is implied; 2 positions and 0.305x leverage remain inside them.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. Observation only — no order placed, no state written, nothing published.
- Failures: none in patrol execution. The unmeasurable spread is reported as an honest data limitation, not a pass.
