# Risk Model and Limit Review — 2026-11-02

Book: NAV 998,800 IDR, gross 600,000 (60.1%), leverage 0.60x, drawdown 0.12%, 4 positions @150,000 (15.0%), 4 fills, kill switch off.

## Limits vs. book (all retained)
- maxPosition/order 20%: 15.0% entries (75% of cap), 5 pt headroom.
- gross 100% / leverage 2.0x: 60.1% used, 0.60x; leverage is unreachable (dead alias).
- drawdown 25%: 0.12% now; promoted XOM worst case 22.66%, near limit.
- daily loss 5%: 0.00% now; a 15% name must fall ~33%.
- open positions/trades: 4/6, 4/20 (desk cap 12/day).
- min notional 5,000: smallest fill 150,000; kill switch off.

## Rules fired vs. never tested
No risk rule fired; all four fills have empty `violations` and `warnings`. Never evidenced in book: max_daily_loss, max_daily_trades, max_gross_exposure, max_leverage, near_max_position, near_max_gross. Coverage gap, not safety proof.

## Control gaps
Concentration check is order-time only; valuation drift can breach 20% without action. Leverage cap is a dead alias behind gross cap. 80% warning threshold sits above the 75% reached by normal 15% entries. peakNav advances only on daily markToMarket. No pre-breach trimming for daily loss.

## Proposed changes (not applied)
- MTM guard: refuse or trim above 20%, warn above 15%.
- Reconcile or remove leverage alias by owner decision.
- Lower warning thresholds; add tests for the six untested rules.
- Advance peakNav on each mark; add an intraday mark.
- Trim when daily change approaches 5%.

File: /home/stocks/virtual-office/docs/business-reports/risk-model-2026-11-02.md — Verdict: limits fit the current book; leverage guard is dead and six rules are untested; changes proposed, not applied.