# Standing Portfolio — 2026-11-20 (10:37)

## CAPITAL
NAV 933,543.73 IDR; cash 793,349.05 IDR. Source: `business-snapshot.json` → account.nav, account.cash.

## EXPOSURE
Gross 140,194.68 IDR, net 140,194.68 IDR, leverage 0.1502. One open position: AAPL buy, 0.02179094 units at 6,433,622.3 IDR, value 140,194.68 IDR, unrealised P&L −652.70 IDR. Source: account + positions[0].

## ONE RISK
Nearest hard limit: `maxPositionPct` = 0.20 (20% of NAV). The open position is 140,194.68 / 933,543.73 = 0.15017 of NAV, i.e. 75.1% of that cap; no breach. Recorded alternatives sit further off: gross 0.1502 vs cap 1.0 (15.0%), leverage 0.1502 vs cap 2 (7.5%), drawdown 0.0665 vs cap 0.25 (26.6%), positions 1 vs cap 6. Source: risk.limits + account.

## ONE OPPORTUNITY
Cash is 793,349.05 IDR = 84.98% of NAV, with one open position and tradesToday 0 (snapshot). Market file: 26 of 28 instruments are `tradable: true`; CL is false ("30.4% of expected sessions missing") and GC is false ("no cached series"). Idle capital, not a signal.

## ONE ACTION
At the next intake, re-measure the open position's value / NAV against the recorded 20% `maxPositionPct` cap and log the updated utilisation. Source: account + risk.limits.
