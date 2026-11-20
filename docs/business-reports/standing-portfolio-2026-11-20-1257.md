# Standing Portfolio Patrol — 2026-11-20

Between-intake patrol. Evidence only: `state/business-snapshot.json` and `state/business-market.json`, both dated 2026-11-20. No order placed and no strategy promoted.

## CAPITAL
NAV IDR 933,543.73; cash IDR 793,349.05. Registered capital IDR 1,000,000. Source: `account.nav`, `account.cash`, `capital.amount` (business-snapshot.json).

## EXPOSURE
Gross IDR 140,194.68 and net IDR 140,194.68 — both 15.02% of NAV; leverage 0.1502. One open position: AAPL buy, 0.02179094 units, value IDR 140,194.68 (`account`, `positions[0]`).

## ONE RISK
Nearest hard limit: `maxPositionPct` = 0.2 (20% of NAV). The sole position is 15.02% of NAV (140,194.68 / 933,543.73) = 75.09% of that limit. Drawdown 6.65% against `maxDrawdownPct` 0.25 (26.6% used); `tradesToday` 0 of 20. `risk.limits` records no looser value.

## ONE OPPORTUNITY
Cash is IDR 793,349.05 — 84.98% of NAV (`account.cash` / `account.nav`) — uncommitted. The market file records AAPL `tradable: true`, 298 bars through 2026-11-18. A fact, not a signal.

## ONE ACTION
At the next intake, re-read `account.nav` and `positions[0].valueIdr`, recompute the single-position weight, and confirm it stays under `maxPositionPct` 0.2 before any desk order. Record the result; do not change any limit.
