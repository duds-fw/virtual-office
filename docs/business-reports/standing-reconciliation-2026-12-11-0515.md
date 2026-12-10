# Standing Settlement Patrol — 2026-12-11 05:15

Scope: routine settlement/cash-integrity patrol (business-snapshot.json). Simulated capital only.

## Cash and position reconciliation
- NAV: 905,991 IDR | Cash: 1,042,014 IDR | Gross exposure: 136,023 IDR | Net: 136,023 IDR
- Realised P&L: -83,471 IDR | Fees paid: 10,538 IDR | Leverage: 0.1501 | Drawdown: 9.4%
- Open positions: 1 (GLD etfs sell 0.02098774909824573 @ 6,481,046.25 IDR = 136,022.57 IDR)
- Orders: 30 filled, 0 refused (refusalCount 0).

## Checks
- Cash - gross exposure = 1,042,014 - 136,023 = 905,991 IDR == NAV — PASS (diff ~0).
- Gross exposure matches open position value (136,022.57 IDR) — PASS.
- Position count matches (1) — PASS.
- No pending/blocked orders; no refusals.

**Verdict:** CLEAR — no cash or position mismatch detected.
