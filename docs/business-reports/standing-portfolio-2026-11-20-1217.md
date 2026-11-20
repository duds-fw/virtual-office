# Standing Portfolio — 2026-11-20 12:17

## CAPITAL
NAV 933,543.73 IDR; cash 793,349.05 IDR (84.98% of NAV). Source: business-snapshot.json `account.nav`, `account.cash`.

## EXPOSURE
Gross 140,194.68 IDR = net 140,194.68 IDR; leverage 0.1502; 1 open position (AAPL buy, 140,194.68 IDR, unrealised -652.70 IDR). Source: `account.gross`, `account.net`, `account.leverage`, `account.openPositions`, `positions[0]`.

## ONE RISK
Nearest hard limit: `risk.limits.maxPositionPct` = 0.20 (20% of NAV). AAPL is 140,194.68 IDR = 15.02% of NAV, so 75.1% of the limit is used. Source: `risk.limits.maxPositionPct`, `positions[0].valueIdr`, `account.nav`.

## ONE OPPORTUNITY
Cash is 793,349.05 IDR = 84.98% of NAV, and only 1 of 6 `maxOpenPositions` slots is used. Source: `account.cash`, `account.nav`, `account.openPositions`, `risk.limits.maxOpenPositions`.

## ONE ACTION
At the next intake, recompute AAPL `valueIdr` ÷ `account.nav` and confirm it remains below 0.20 using only these two files.
