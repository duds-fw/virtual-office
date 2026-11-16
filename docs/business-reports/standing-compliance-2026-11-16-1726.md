# Standing Compliance Patrol — 2026-11-16 17:26

Source: `business-snapshot.json` (orders, risk, strategies, account), read at
patrol time. Rules patrolled: the hard limits enforced in code by
risk-engine.js (20% single instrument · 100% gross · 2x leverage · 25%
drawdown · 5% daily loss · 6 positions · 20 trades/day · 20% per order ·
promoted strategy behind every risk-opening order · risk-reducing orders never
blocked).

**Clear.** Evidence:

- All 21 orders on record are `filled`; 0 refused, 0 with violations, 0 with
  warnings in their recorded `riskApproval`.
- No limit is crossed: drawdown 6.16% (limit 25%), gross 30.1% (limit 100%),
  leverage 0.30x (limit 2x), 2 positions (limit 6), 0/20 trades today, largest
  position AAPL 15.09% (limit 20%), largest risk-opening order on record 15.01%
  (limit 20%).
- Kill switch: off. Market gaps: none; two instruments (CL, GC) carry
  `tradable: false` for data reasons — reported in
  `data-check-2026-11-16.md`, none tradable, so none can be traded.
- Every risk-opening order on record names a promoted strategy; no order opened
  risk without one.
- Boundaries intact: live trading off, real capital off, external publishing
  off — no order on record is anything but simulated.
