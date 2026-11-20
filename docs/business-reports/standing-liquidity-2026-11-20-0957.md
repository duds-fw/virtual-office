# Standing Liquidity & Spread Patrol — 2026-11-20 09:57

Scope: `state/business-market.json` + `state/business-snapshot.json` (both `date: 2026-11-20`; generatedAt 1795139830688 / 1795139830710).

**Spreads / liquidity: clear — no figure to report.** Neither file contains a bid, ask, spread, or liquidity field, so no spread/liquidity value can be cited and no change evidenced. The market file holds last price, returns, maxMove, missingSessions/ageDays and `gaps: []` — data-integrity metrics, not spreads. No figure invented.

**Not tradable (exact recorded reasons):**
- `CL` (futures, alphavantage, commodity): `tradable: false`, reason "30.4% of expected sessions missing" (missingSessions 49, longestHole 3, bars 112, last 96.88, to 2026-11-19).
- `GC` (futures, alphavantage): `tradable: false`, reason "no cached series" (bars 0).

Other 26 of 28 instruments are `tradable: true` with empty `reasons`.

**Fills / refusals today:** none dated 2026-11-20. `risk.tradesToday: 0`. Latest fill `fil_mwn41qbt002` (IWM sell) at 1795066166153 ≈ 20.5 h before the snapshot timestamp — 2026-11-19. All 24 orders are `status: filled`; neither file has a refused/rejected/cancelled order or a refusals field. No order placed on this patrol.

No recorded limit is claimed changed. All claims trace to the two named files.
