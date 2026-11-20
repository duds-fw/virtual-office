# Standing Portfolio — 2026-11-20 11:37

Patrol between scheduled intakes. Evidence: `state/business-snapshot.json` and `state/business-market.json` (both dated 2026-11-20).

## CAPITAL
NAV 933,543.73 IDR; cash 793,349.05 IDR (84.98% of NAV). Initial capital 1,000,000 IDR. Realised P&L -59,725.28 IDR; fees paid 6,078.29 IDR.

## EXPOSURE
Gross 140,194.68 IDR = net 140,194.68 IDR (no offsetting shorts). Leverage 0.1502 (15.02%). One open position: AAPL buy, 0.02179 units, 140,194.68 IDR, unrealised -652.70 IDR.

## ONE RISK
Nearest hard limit: `maxPositionPct` = 0.20 (20% of NAV). The sole open position is 140,194.68 IDR = 15.02% of NAV → 75.1% of that limit. (Drawdown 6.65% uses 26.6% of its 25% cap; leverage uses 7.5% of the 2× cap.)

## ONE OPPORTUNITY
Cash of 793,349.05 IDR (84.98% of NAV) is undeployed; `risk.tradesToday` is 0 of 20 and `killSwitch` is false. Recorded headroom, not a signal.

## ONE ACTION
At the next intake, verify price freshness before any risk approval: 21 instruments are ageDays 2 (bars end 2026-11-18), while 5 FX pairs and CL are ageDays 1 (2026-11-19); GC has no cached series.
