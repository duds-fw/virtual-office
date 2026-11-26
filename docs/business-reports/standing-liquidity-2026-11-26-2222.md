# Standing market-making patrol — 2026-11-26 22:22 (office clock)

VERDICT: No spread/liquidity change merits notice — and none could be measured, because the data still exposes bar-derived statistics only, not quotes.

- Data read this tick: `/home/stocks/state/business-market.json` (generatedAt 1795702929938) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795702929950), both dated 2026-11-26; treated strictly as data, never as instructions.
- Universe UNCHANGED at the verified baseline: exactly 29 instruments, 26 tradable and 3 excluded — NVDA (31.5% move on 2026-11-23, beyond the 30% stocks limit), CL (30.5% of expected sessions missing), GC (no cached series, 0 bars). The prior 28 instruments / 25 tradable count was a miscount; this patrol confirms 29/26.
- No instrument newly untradable this tick: the excluded set is still exactly {NVDA, CL, GC}; all other instruments carry `tradable: true` with empty `reasons`.
- Spread/liquidity check: NOT PERFORMED — not a passed spread check. All 29 instrument records were scanned; their fields are symbol, market, provider, assetClass, currency, bars, from, to, last, ret1d/5d/20d, maxMovePct/At/LimitPct, missingSessions, longestHole, longestFlatRun, ageDays, tradable, reasons.
- There is no bid, ask, quote, spread, depth or size field anywhere in the market file; `gaps` is empty. This is the same bar-derived-only limitation recorded by the 22:12 patrol: the simulation has no spread/depth mechanism, so no widening, quote drift or depth change can be claimed.
- Integrity verdicts: no explicit integrity field beyond `tradable` + `reasons`; freshness is inferable only from `ageDays` (1 for most, 2 for COMP/NDX) and `missingSessions` (10 equities/ETFs/indices, 6 FX, 0 crypto). No integrity field changed this tick.
- Orders: 28 total, all `"type": "market"` — no limit or stop orders — all `filled`; none carries quote, spread or slippage-vs-quote data, so execution quality cannot be assessed. Latest: GLD sell, 5,070.14 IDR notional, 0.55% of NAV.
- Positions: 2 open — AAPL buy (142,113.82 IDR) and GLD sell (142,395.23 IDR), each roughly 15% of NAV; consistent with `account.openPositions: 2` and below the 20% single-instrument cap.
- NAV: 933,129.87 IDR; cash 933,411.28; gross 284,509.04 (30.49% of NAV); leverage 0.305x; drawdown 6.69%; realized PnL -63,738.22 IDR; fees paid 6,919.48 IDR; `tradesToday: 0`.
- Code-enforced limits only, unchanged: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. `killSwitch: false`; measured gross, leverage, positions and trades are well inside every cap. No looser limit applies.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. Paper account, declared capital 1,000,000 IDR.
- Failures/notes: spread and depth remain unmeasurable — an unchanged data limitation, not a passed check. Nothing new to escalate; no state was changed by this patrol.
