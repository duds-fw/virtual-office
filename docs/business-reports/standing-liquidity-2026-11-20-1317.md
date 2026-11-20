# Standing Liquidity / Spread Patrol — 2026-11-20 13:17

Evidence: `state/business-market.json` and `state/business-snapshot.json` (dated 2026-11-20). No order placed; no limit stated looser than recorded.

Spread/liquidity — clear. Neither file records a bid, ask, spread, quote or depth figure, so no spread or liquidity number is reported. Market `gaps` is `[]` (line 640). No change is detectable from these two files.

Instruments — 28 counted (market lines 4–639): 26 `tradable: true`, 2 `tradable: false`:
- CL (futures/alphavantage, line 623): reason "30.4% of expected sessions missing" (49 missing sessions, longest hole 3).
- GC (futures/alphavantage, line 634): reason "no cached series" (0 bars).

Orders — 24 recorded (snapshot lines 30–738), all `status: "filled"`; none pending/cancelled/rejected. 24 matching fills (lines 739–1004).

Fills/refusals today — none. `risk.tradesToday` = 0 (line 1019); latest fill at 1795066166153 (line 749) predates today. No refusal/rejection entry exists. `decisions` holds two `skipped` items only: IWM "no entry signal", AAPL "already at target" (lines 2221–2234).

Verdict: no spread/liquidity change merits notice; no fills today; CL and GC remain non-tradable for the exact reasons above.
