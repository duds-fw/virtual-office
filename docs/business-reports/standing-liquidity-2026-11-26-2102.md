# Standing market-making patrol — 2026-11-26 21:02 (office clock)

**Verdict: No spread or liquidity change merits notice — nothing to act on; the state matches the verified baseline.**

- Data read: `business-market.json` (29 instruments, `generatedAt` 1795698129966) and `business-snapshot.json` (`generatedAt` 1795698129978), both dated 2026-11-26. Treated strictly as data.
- Breadth / tradability: 29 instruments, 26 tradable, 3 excluded — unchanged. A prior patrol's 28 instruments / 25 tradable count was wrong; it is not repeated here.
- Exclusions, unchanged, no newly untradable instrument: NVDA (31.5% move on 2026-11-23, beyond the 30% stocks move limit), CL (30.5% of expected sessions missing), GC (no cached series, 0 bars). All 26 tradable entries carry empty `reasons`; integrity verdicts are stable.
- No spread mechanism: no `bid`, `ask`, `quote`, `depth` or `spread` fields anywhere in the market file — only bar-derived statistics (`last`, `ret1d`/`ret5d`/`ret20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`) plus `tradable`/`reasons`. Same finding as the 20:52 patrol; recorded as unchanged, not claimed as a new mechanism.
- Snapshot price data is execution-only (`priceIdr`, `notionalIdr`); it carries no bid/ask or depth either.
- Orders: 28 orders, every one `type: market` and `status: filled` — matches the verified 28-market-order baseline. No limit or post-only orders, no resting quotes.
- NAV / book: NAV 933,129.87 IDR; cash 933,411.28; gross 284,509.04 (30.5% of NAV); net -281.41; leverage 0.305x; realized PnL -63,738.22; fees paid 6,919.48; drawdown 6.69%; open positions 2.
- Positions (2): AAPL buy 142,113.82 IDR (~15.2% NAV); GLD sell 142,395.23 IDR (~15.3% NAV). Both inside the 20%-per-instrument cap; gross well inside the 100%-of-NAV whole-book cap.
- Latest risk approval (`ord_mwu2xtwj001`, GLD sell): order notional 5,070.14 IDR = 0.55% NAV, post-position 15%, post-gross/leverage 29.6%, post-open-positions 2, tradesToday 0, daily change -0.0004%; `warnings: []`. All 28 risk approvals show empty `warnings`.
- Code-enforced limits, stated without loosening: 20% NAV one instrument, 100% NAV whole book, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. Every observed value is inside all of them.
- Strategy QA verdicts in the snapshot (`result: fail` on several research candidates, Sharpe below floors) are strategy validations, not market-integrity or liquidity failures; they add no untradable instrument.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. This patrol changed no state and published nothing.
- Failures: none. Both files were read and counts reconciled against the verified baseline.
