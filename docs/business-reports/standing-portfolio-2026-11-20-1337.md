Standing portfolio patrol — 2026-11-20 (evidence: business-snapshot.json, business-market.json)

## CAPITAL
NAV (snapshot account.nav) IDR 933,543.73; cash (account.cash) IDR 793,349.05, or 84.98% of NAV.

## EXPOSURE
Gross = net = IDR 140,194.68 (account.gross / account.net). Leverage 0.15017x. Open positions: 1 — positions[] holds AAPL buy, 0.02179094 units, value IDR 140,194.68; account.openPositions = 1. Orders in file: 24, all with status "filled"; none open or pending.

## ONE RISK
Nearest hard limit: risk.limits.maxPositionPct = 0.2 (20% of NAV = IDR 186,708.75). The single position of IDR 140,194.68 is 15.02% of NAV, so 75.1% utilised. Other recorded limits sit further away: drawdown 6.65% of 25%, gross 15.02% of 100%, leverage 0.15 of 2, positions 1 of 6, tradesToday 0 of 20.

## ONE OPPORTUNITY
Market file: 26 of 28 instruments tradable. The two blocked are CL (49 missingSessions, reason "30.4% of expected sessions missing") and GC (bars 0, "no cached series"); gaps = [].

## ONE ACTION
At the next intake, recompute the AAPL position value divided by NAV and confirm it stays below maxPositionPct = 0.2 before any new order is authorised.
