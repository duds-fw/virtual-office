# Standing settlement patrol — 2026-12-14

Owner: Fin (patrol) · Evidence: `node portfolio.js account`, `node business-report.js digest`.

## Cash & reconciliation
- Cash 1,047,469 IDR · NAV 908,845 IDR · Gross exposure 684,050 IDR.
- Realised P&L -83,471 IDR · Fees 11,644 IDR · Unrealised +3,959 IDR. Net -91,156 IDR incl. fees.
- 0 trades today, 0 fills today — no settlement movement to reconcile this tick.

## Revenue (registry, record only)
- Collected on record 0.01 XMR · spent 0 XMR · net 0.01 XMR · subscribers 1.
- Confirmed entries only — not a wallet balance; the office holds and moves no funds. (Boundary intact.)

## Flags
- No reconciliation discrepancy observed at account-summary level. Full ledger-vs-snapshot reconcile (`node portfolio.js reconcile`) not executed this patrol (no trades today); recommend on next trade day.
- Daily-loss cap not computable from snapshot (no dailyPnlIdr field) — finance/control gap noted (also flagged by portfolio/risk).

Verdict: Settlement clean. No cash movement. No action.
