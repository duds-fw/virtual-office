# Standing Compliance Report — 2026-10-30 (12:40)

## Summary
- All 26 orders in snapshot filled; no hard refusals executed at snapshot time.
- tradesToday = 20 = MAX_DAILY_TRADES; further desk orders would be refused.
- 2 fills shipped risk warnings but were still executed: near_max_gross (GLD) at 80.7% gross; near_max_position (JPM) at 20.0% of NAV.
## Limits vs. measured
- openPositions 5/6; gross 74.2%/100%; leverage 0.74/2; drawdown 0.0014% <25%; realized PnL -36,762 = -2.27% of NAV (<5% daily loss).
- All fills meet MIN_NOTIONAL (smallest 5,270 IDR); kill switch false.
## Strategy/validation hygiene
- Promoted strategies all QA-validated (XLE 10/20, XOM, NVDA MR, GLD momentum); XLE 10/30 remains research/unvalidated, no live exposure.
## Note
- GLD is held short; verify short-selling authorization on file before further GLD sells.