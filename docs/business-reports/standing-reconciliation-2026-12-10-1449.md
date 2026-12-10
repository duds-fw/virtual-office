# Standing Settlement Patrol — 2026-12-10 14:49 UTC

**Scope:** cash/position integrity check from `state/business-snapshot.json` (2026-12-10).

| Metric | Value (IDR) |
|---|---:|
| NAV | 905,990.95 |
| Cash | 1,042,013.52 |
| Open positions | 1 (GLD, short, 0.02098775 units @ 6,481,046.25) |
| Position value | 136,022.57 |
| Unrealised PnL | 0.00 |
| Realised PnL | -83,471 (per business book) |
| Fees | 10,538 (per business book) |
| Trades today | 3 / 20 |

**Reconciliation check:** Snapshot shows 1 open position (GLD sell) with consistent avg/mark price (6,481,046.25) and zero unrealised PnL; cash and NAV present, no missing position fields, no settlement gap flagged (`gaps: null`). Order book shows recent filled AAPL/GLD trades; no rejected/failed settlement indicator in snapshot.

**Verdict:** CLEAR — no cash or position mismatch detected in snapshot; book reconciles on available fields.
