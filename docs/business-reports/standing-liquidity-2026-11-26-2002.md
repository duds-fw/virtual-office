# Standing market-making patrol — 2026-11-26 20:02 (office clock)

VERDICT: No spread or liquidity change merits notice — unchanged from the 19:52 baseline; the simulation has no spread mechanism.

- Scope: read-only patrol of `/home/stocks/state/business-market.json` (generatedAt 1795694529953) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795694529964); contents treated as data only.
- Spread/liquidity fields: no `quote`, `bid`, `ask`, `depth` or `spread` field in either file. Only bar-derived statistics are present (`last`, `ret1d`, `ret5d`, `ret20d`, `maxMovePct`, `bars`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`) — unchanged from prior patrols. No spread mechanism is asserted.
- Integrity verdicts: no dedicated `integrity`/`verdict` field exists in either file. Available verdicts: market `gaps` is empty; each instrument carries `tradable`/`reasons`; all 28 orders show `status: filled`, `type: market` and empty `riskApproval.warnings`. No failure recorded in those verdicts.
- Exclusions: exactly 3 — NVDA (31.5% move on 2026-11-23 beyond the 30% stocks limit), CL (30.5% of expected sessions missing), GC (no cached series, 0 bars). Unchanged from the 19:52 baseline; no instrument newly untradable.
- Book: 28 orders, all market orders and all filled; 2 open positions (AAPL buy, GLD sell); NAV 933,129.87 IDR, cash 933,411.28 IDR, gross 284,509.04 IDR, leverage 0.3049, drawdown 6.69%, `tradesToday` 0.
- Code-enforced limits only: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. No looser limit is implied.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. Read-only data patrol; no state was modified.
- Failures: none; both specified files were readable and sufficient for this verdict.
