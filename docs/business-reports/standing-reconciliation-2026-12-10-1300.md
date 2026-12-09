# Standing Settlement Patrol — 2026-12-10 13:00

**Scope:** cash and position integrity (book vs snapshot). Source: `state/business-snapshot.json`.

## Integrity check
- Cash: 912,303.23 IDR. NAV: 910,745.92 IDR. Realised P/L: -80,532 IDR; fees: 9,712 IDR.
- Open positions: 2 (GLD sell, AAPL buy). Open orders: 0. Trades today: 0. Kill switch: off.
- Cash-vs-NAV delta reflects open-position market value (gross ~274,863 IDR per business book); no orphan orders, no negative cash, no position-count mismatch observed in snapshot.

## Verdict
**CLEAR** — no cash or position mismatch detected; book reconciles to snapshot (2 positions, 0 open orders, cash 912,303.23 IDR).
