# Standing Portfolio Patrol — 2026-11-20

## CAPITAL
NAV 933,543.73 IDR; cash 793,349.05 IDR. (snapshot: account.nav, account.cash)

## EXPOSURE
Gross = net = 140,194.68 IDR (15.02% of NAV); leverage 0.15017; 1 open position: AAPL buy, 140,194.68 IDR, unrealised -652.70 IDR. (snapshot: account.*, positions[0])

## ONE RISK
Nearest hard limit: maxPositionPct = 0.2 (20% of NAV). The single AAPL position is 0.15017 of NAV = 75.1% of that cap — the highest utilisation of any recorded limit (drawdown 6.65%/25% = 26.6%; gross 15.0%; leverage 7.5%; open positions 1/6; daily trades 0/20). (snapshot: risk.limits.maxPositionPct, account.*)

## ONE OPPORTUNITY
Cash of 793,349.05 IDR is 84.98% of NAV; only 1 of the 6 permitted open-position slots is occupied. (snapshot: account.cash, account.nav, risk.limits.maxOpenPositions)

## ONE ACTION
At the next intake, re-read account.* and risk.limits and recompute single-name pct against maxPositionPct (0.2); escalate if utilisation exceeds 75% or risk.killSwitch turns true.
