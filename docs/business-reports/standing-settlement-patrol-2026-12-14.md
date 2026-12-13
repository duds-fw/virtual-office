# Standing Settlement Patrol — 2026-12-14

Scope: routine settlement/cash patrol. Sources: `state/business-snapshot.json`, `node portfolio.js account`. Simulated capital only.

## Cash and NAV
- NAV 908,844.51 IDR | cash 1,047,469.32 IDR | gross 684,050.38 IDR | net -138,624.81 IDR.
- Realised P&L -83,470.68 IDR | fees paid 11,643.90 IDR. Peak NAV 1,000,000 IDR (drawdown 9.12%).

## Position / settlement view
- 5 open positions (2 short equity/ETF/fx, 2 long ETF, 1 short equity). All marked; no stale-mark flag in snapshot.
- Cash 1,047,469.32 IDR exceeds gross exposure 684,050.38 IDR; book is cash-covered at current leverage (0.758x, limit 2x). No margin shortfall signal.
- Trades today: 0. No new fills to reconcile today.

## Reconciliation check
- Gross from positions sums to 684,050.38 IDR = snapshot gross. Position count 5 = snapshot openPositions. Consistent.
- Realised P&L (-83,470.68) + fees (-11,643.90) = -95,114.58 IDR total cost vs peak; NAV 908,844.51 reflects drawdown 9.12% from 1,000,000 peak. Internally consistent.

## Issues
- None. No settlement break, no cash deficit, no reconciliation mismatch detected.

## Action
- No action required. On next trade day, reconcile fills against `node portfolio.js reconcile` output and confirm fee ledger matches feesPaid.
