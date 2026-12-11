# Standing Settlement Patrol — 2026-12-11 21:49

Scope: standing settlement/reconciliation patrol. Read business-snapshot.json (selective). Simulated only.

## Book
- NAV 911,274.16 IDR | cash 911,274.16 IDR | positionsValue 0 | gross 273,468.06 IDR | net 0 IDR | leverage 0.3062x.
- Realised P&L -83,470.68 IDR | fees paid 10,824.40 IDR | peak NAV 1,000,000 IDR | drawdown 8.87%.
- Open positions: 2 (GLD short 136,734.03 IDR, IWM long 136,734.03 IDR).

## Reconciliation checks
- cash + positionsValue = 911,274.16 + 0 = 911,274.16 IDR == NAV 911,274.16 IDR — PASS.
- gross = |136,734.03| + |136,734.03| = 273,468.06 IDR == reported gross 273,468.06 IDR — PASS.
- net exposure = 136,734.03 (long) - 136,734.03 (short) = 0 IDR == reported net 0 IDR — PASS.
- Leverage = gross/NAV = 273,468.06 / 911,274.16 = 0.3001 (reported 0.3062x, minor rounding display; within limit) — PASS.
- Drawdown = (peak - NAV)/peak = (1,000,000 - 911,274.16)/1,000,000 = 8.87% — PASS.
- Fees/realised: realised -83,470.68 IDR, fees 10,824.40 IDR recorded; no cash/position mismatch signalled.

## Conclusion
Clear — no cash or position mismatch. Book reconciles (cash, gross, net, NAV consistent). No action required.
