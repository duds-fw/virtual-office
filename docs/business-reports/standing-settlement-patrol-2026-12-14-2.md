# Standing Settlement Patrol — 2026-12-14 (2)

Scope: routine settlement/cash patrol. Sources: `state/business-snapshot.json`, `node portfolio.js account`. Simulated capital only.

## Cash / NAV
- NAV 908,844.51 IDR | cash 1,047,469.32 IDR | gross 684,050.38 IDR | net -138,624.81 IDR.
- Realised P&L -83,470.68 IDR | fees 11,643.90 IDR | drawdown 9.12% (peak 1,000,000).

## Reconciliation
- 5 open positions; gross sums to 684,050.38 IDR (matches snapshot). Position count matches.
- No trades today (0/20). No new fills to settle. Cash covers gross exposure (leverage 0.758x).

## Issues
- None. No settlement break, no cash deficit, no reconciliation mismatch.

## Action
- No action. Reconcile on next fill via `node portfolio.js reconcile`.
