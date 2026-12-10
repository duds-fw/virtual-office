# Standing Reconciliation Patrol — 2026-12-11 00:12

**Scope:** routine between-intake settlement/cash integrity patrol (snapshot only). No shell commands run.

## Book reconciliation
- NAV: 905,990.95 IDR | Cash: 1,042,013.52 IDR | Gross exposure: 136,022.57 IDR | Net: -136,022.57 IDR
- Check (cash + net = NAV): 1,042,013.52 + (-136,022.57) = 905,990.95 — MATCH (diff 0.00)
- Check (start 1,000,000 + realised - fees = NAV): 1,000,000 + (-83,470.68) - 10,538.37 = 905,990.95 — MATCH (rounding diff -7e-10)
- Gross == |net|: TRUE (single short position)

## Positions / cash integrity
- Open positions: 1 (GLD sell short, 0.02098775 units, value 136,022.57 IDR, unrealised PnL 0 IDR) — matches account.openPositions=1.
- Realised PnL: -83,470.68 IDR | Fees paid: 10,538.37 IDR | Drawdown: 9.40%
- No cash/position mismatch detected.

## Verdict
CLEAR — cash, position value, NAV, realised PnL and fees reconcile.
