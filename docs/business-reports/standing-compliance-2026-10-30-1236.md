# Standing Compliance Report — 2026-10-30

## Summary
- All orders in snapshot filled; no hard refusals executed at snapshot time.
- tradesToday = 20 (MAX_DAILY_TRADES limit reached); further desk orders would be refused.
- 2 orders shipped risk warnings but still filled: near_max_gross (GLD) 80.7% gross, near_max_position (JPM) 20.0% of NAV.
## Limits vs. measured
- openPositions 5/6; gross 74.2%/100; leverage 0.74/2; drawdown 0.001% <25; realized PnL -36,762 (2.27% of NAV <5% daily loss).
- Session min notional 5K met on all fills (smallest 5,270).
## Strategy/validation hygiene
- Promoted: XLE 10/20 (val PASS), XOM (PASS), NVDA MR (PASS), GLD momentum (PASS).
- XLE 10/30 still `research` (unvalidated) — no live promotion; OK.
- NVDA gross profit factor low 3.09 despite target; monitored.
## Note
- GLD held short (sell side); ensure short-selling authorization on file.