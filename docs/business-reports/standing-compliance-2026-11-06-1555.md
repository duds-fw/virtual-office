# Standing Compliance — 2026-11-06 (15:55)

**Verdict:** COMPLIANT — no active risk warnings.

- Kill switch: off (risk.killSwitch = false)
- Orders: 12 processed, all `filled`, every `riskApproval.warnings = []`
- Positions: 5 open (limit 6); max position ~15% of NAV (limit 20%)
- Gross exposure 701,117 IDR / NAV 935,051 IDR = 75.0% (limit 100%)
- Leverage 0.750 (limit 2.0); drawdown 6.49% (limit 25%)
- Trades today 2 (limit 20)
- Desk decisions: 8 skipped — 7 "already at target"; 1 (JPM-mean_reversion-entry1-period30) "below the notional floor" (no JPM position taken)
- Pending promotions: none in snapshot
- No orders refused by risk layer; no refusals except the JPM notional floor skip noted above
