# Standing market-making patrol — 2026-11-26 19:32 (office clock)

**Verdict:** No notice-worthy spread or liquidity change — the simulation still has no spread mechanism, the same 3 instruments remain excluded (NVDA, CL, GC), and none is newly untradable.

## Scope
- Sources: `business-market.json` (generatedAt 1795692729931) and `business-snapshot.json` (generatedAt 1795692729950), both dated 2026-11-26, read as data only.
- Boundaries: live trading **OFF** · real capital **OFF** · external publishing **OFF**.

## Spread and liquidity
- No `bid`, `ask`, `spread`, `depth`, `quote` or order-book field exists in either file. The market file carries bar-derived statistics only (`last`, `ret1d/5d/20d`, `maxMovePct`, `missingSessions`, `ageDays`). There is no spread to widen or tighten — unchanged from the 19:22 finding.
- All 28 ledger orders are `"type": "market"`; no passive or limit orders found. Unchanged. (Orchestrator correction at acceptance: the snapshot carries 28 orders, not 29 — verified directly against `business-snapshot.json`.)
- Book: NAV 933,129.87 (snapshot currency IDR), cash 933,411.28, gross 284,509.04, leverage 0.305, 2 open positions (AAPL buy, GLD sell). Cash exceeds gross; no liquidity stress flag and no change meriting notice.

## Per-instrument integrity (29 instruments)
- 26 tradable; 3 excluded — identical to the 19:22 patrol:
  - NVDA — `tradable: false`, 31.5% move on 2026-11-23 beyond the 30% stocks limit.
  - CL — `tradable: false`, 30.5% of expected sessions missing (51 missing, 116 bars).
  - GC — `tradable: false`, no cached series (0 bars).
- No newly untradable instrument and no new suspicious flag. Largest tradable short-term move: XMRUSD `ret5d` +13.6% (max move 23.3% vs 50% limit) — noted, not excluded. COMP/NDX lag one session (to 2026-11-24, `ageDays` 2) but remain tradable.

## Code-enforced limits — headroom
- One instrument ≤20% NAV: AAPL 15.2%, GLD 15.3% — within.
- Whole book ≤100% NAV and leverage ≤2x: gross 30.5% NAV, leverage 0.305 — within.
- Drawdown ≤25%: 6.69% — within. Max day loss ≤5%: no current day-change field in the snapshot summary; no breach visible.
- ≤6 open positions: 2 — within. ≤20 trades/day: newest order predates this session (`createdAt` 1795487567779); 0 today — within.

## Failures and limits of this patrol
- No tool or data failure. No spread mechanism is claimed.
- Only the current point-in-time files were in scope; no prior-patrol NAV baseline was read. "Unchanged" therefore applies to the structural findings (no spread fields, all-market orders, the 3 exclusions) supplied by the 19:22 brief, not to a NAV comparison.
