# Standing Reconciliation — 2026-12-07 02:50

**Status: CLEAR — no cash/position mismatch.**

- NAV 910,028.72 IDR = cash 1,049,229.42 − position value 139,200.70 (GLD short, 0.0217993 units @ 6,385,572.37).
- Cash = capital 1,000,000 + realized PnL −80,532.42 − fees 9,438.86 + short proceeds 139,200.70 = 1,049,229.42. Reconciles exactly.
- Open positions: 1 (GLD sell) matches `openPositions`; committed notional 139,200.70 = gross exposure.
- Last fill `fil_mx9uqtf0008` (GLD sell, 0.0217993 units) matches the open position units and price; no orphaned or unmatched fills.
- Drawdown 8.997% < 25% limit; leverage 0.153 < 2.0. Risk kill-switch off.

No action required.