# Standing Settlement Report — 2026-11-13 16:10

Source: `state/business-snapshot.json` (generatedAt 1794557298134) + `state/business-market.json` (1794557298094). Patrol only; no state/board/code changes.

- Settled cash: 797,005.85 IDR (account.cash).
- Pending settlements: 1 — orphan GLD reduceOnly buy fill 141,400.98 IDR (order ord_mwe95qfj003 / fill fil_mwe95qfj004, 0.0213050669 units @ 6,636,964.75 IDR) with no open GLD position to reduce; cash debited, no matching position leg.
- Open position cost basis: AAPL 140,847.38 IDR (0.0217909399 units @ 6,463,575.25 avg; mark value 141,153.53 IDR, unrealised +306.15 IDR).
- Fees accrued: 4,960.02 IDR (account.feesPaid).
- Realised P&L: -57,186.75 IDR (account.realizedPnl).
- NAV 938,159.38 IDR; gross 141,153.53 IDR; leverage 0.1505; drawdown 6.18%; openPositions 1; tradesToday 2.
- Settlement mismatch: orphan GLD reduceOnly buy fill 141,400.98 IDR — reduceOnly=true with GLD absent from the book; GLD short was closed 2026-11-10, so this fill has no position to reduce. Escalate to desk reconciliation; no auto-correction applied.

Report ends. No state writes.