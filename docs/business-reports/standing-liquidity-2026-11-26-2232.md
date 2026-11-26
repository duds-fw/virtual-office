# Standing market-making patrol — 2026-11-26 22:32 (office clock)

VERDICT: No spread or liquidity change merits notice — unchanged from the 22:22 patrol, because the simulation has no spread/depth mechanism to change.

- Scope: only `/home/stocks/state/business-market.json` and `/home/stocks/state/business-snapshot.json` were read, as data; no code, tests, git or external sources were consulted.
- Instrument count: EXACTLY 29 instruments, 26 tradable and 3 excluded (market file lines 4-663). The earlier 28 instruments / 25 tradable count was wrong; verified baseline stands.
- Exclusions unchanged: NVDA (maxMovePct 0.3148, 31.5% move on 2026-11-23 — line 64), CL (30.5% of expected sessions missing, 51 missing — line 644), GC (no cached series, 0 bars — lines 654-662).
- Newly untradable: none. No instrument lost or gained tradable status relative to the verified baseline.
- Integrity verdicts: no explicit integrity field exists in either file. The only verdict-like data are `tradable` and `reasons`; `reasons` is non-empty only for NVDA, CL and GC. Unchanged.
- Spread/depth fields: case-insensitive grep for bid, ask, depth, quote, spread, liquidity and integrity returned zero matches in both files. Only bar-derived statistics are present (`bars`, `last`, `ret1d/5d/20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`). Unchanged data limitation — NOT a passed spread check.
- Orders: snapshot lines 39-872 hold 28 orders (`"id": "ord_..."` x28), all `"type": "market"` and all `"status": "filled"`; there are no resting quotes, limit orders or depth records. Unchanged from baseline.
- Exposure: NAV 933,129.87 IDR, cash 933,411.28, gross 284,509.04 (30.5% NAV), net -281.41, leverage 0.3049x, drawdown 6.69%, 2 open positions (AAPL 15.2% NAV long, GLD 15.3% NAV short), risk.tradesToday 0, refusals 0 (snapshot lines 8-38, 1183-1198, 2726-2727).
- Code-enforced limits only (snapshot `risk.limits`, lines 1185-1195): one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV, min notional 5,000 IDR; killSwitch false. No looser limit observed or implied.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. This patrol is read-only observation of simulated state.
- Honest failure: spread and depth quality remain unmeasurable from these files. Absence of adverse data is not evidence of healthy spreads; report "not measurable", not "clean".
- Reproduce with file tools only: grep both files for the field names above, `grep '"id": "ord_'` and `grep '"type": "'` in the snapshot, and count `tradable` true/false in the market file.
