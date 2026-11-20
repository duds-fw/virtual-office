# Standing Portfolio Patrol — 2026-11-20 (10:17)

Evidence: business-snapshot.json and business-market.json only. Figures in IDR.

## CAPITAL
NAV 933,543.73; cash 793,349.05 (snapshot account.nav, account.cash).

## EXPOSURE
Gross = net = 140,194.68; leverage 0.1502 (15.02% of NAV); 1 open position — AAPL buy, 0.02179 units, value 140,194.68 (account.*, positions[0]).

## ONE RISK
Nearest hard limit: maxPositionPct = 0.2 (20% of NAV). AAPL position 140,194.68 / NAV 933,543.73 = 15.02% of NAV, i.e. 75.1% of that limit (risk.limits.maxPositionPct, account.nav, positions[0].valueIdr). No limit is recorded looser than this.

## ONE OPPORTUNITY
risk.tradesToday = 0 against maxDailyTrades = 20, and killSwitch = false: daily execution capacity is fully unused on 2026-11-20 (snapshot risk.*).

## ONE ACTION
At the next intake, re-read account.nav and positions[0].valueIdr and recompute position/NAV against maxPositionPct 0.2 before any order; no trade is named or placed in this patrol.
