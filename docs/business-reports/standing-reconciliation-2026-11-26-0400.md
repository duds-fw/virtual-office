# Standing Settlement Patrol — Reconciliation

**Run:** 2026-11-26-0400
**Task:** task_80wfaw (Monitoring, owner fin)

## Sources
- `/home/stocks/state/business-snapshot.json` (snapshot date 2026-11-26, generatedAt 1795639929891)

## Verdict
**CLEAR — reconciled within tolerance.**

## Key figures
- NAV: 933,396.19 IDR
- Cash: 933,411.28 IDR
- Gross exposure: 281,307.46 IDR (leverage 30.14%)
- Net exposure: -15.10 IDR (long AAPL 140,646.18 / short GLD 140,661.28)
- Realised P&L: -63,738.22 IDR
- Fees paid: 6,919.48 IDR
- Drawdown: 0.0666%
- Open positions: 2 (AAPL buy, GLD sell)

## Reconciliation checks
- NAV = cash + net: OK (exact to float precision)
- Gross = sum(|position values|): OK
- Net = long - short: OK
- Leverage 30.14% <= 200% limit: OK
- Per-position ~15.05% of NAV <= 20% limit: OK
- Open positions 2 <= 6 limit: OK
- Cash above NAV by 15.10 = net short: explained, not a mismatch

## Action
Place no order. No cash or position mismatch merits attention.
