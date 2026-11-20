# Standing Portfolio Patrol — 2026-11-20

## CAPITAL
NAV 933,543.73 IDR; cash 793,349.05 IDR (84.98% of NAV). Declared capital 1,000,000 IDR. Source: business-snapshot.json capital, account.nav, account.cash.

## EXPOSURE
Gross 140,194.68 IDR = net 140,194.68 IDR; leverage 0.1502 (15.02%). One open position: AAPL buy, 0.02179094 units, value 140,194.68 IDR, unrealised -652.70 IDR. Source: snapshot account.gross/net/leverage/openPositions and positions[0].

## ONE RISK
Nearest hard limit: maxPositionPct = 0.2 (20% of NAV), snapshot risk.limits. AAPL is 15.02% of NAV (140,194.68 / 933,543.73): 75.1% of that limit used, 4.98 pp headroom. Drawdown is 6.65% vs 25% ceiling (26.6%), so not closer. No limit is recorded looser than shown.

## ONE OPPORTUNITY
Fact from business-market.json: 28 instruments listed, 26 tradable; CL and GC are not (CL 30.4% of expected sessions missing; GC no cached series). Cash of 793,349.05 IDR is undeployed at 84.98% of NAV. Observation only — not a trade or signal.

## ONE ACTION
Next intake: re-read snapshot account and risk.limits and recompute AAPL position / NAV against maxPositionPct 0.2 before any order approval.
