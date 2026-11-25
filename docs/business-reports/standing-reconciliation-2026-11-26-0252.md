# Standing Settlement Reconciliation — 2026-11-26 02:52

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795632729907).

## Checks

- **NAV identity:** cash 933,411.28 − net exposure −15.10 = 933,396.19 NAV. ✓
- **Gross exposure:** AAPL 140,646.18 + GLD 140,661.28 = 281,307.46 = reported gross. ✓
- **Leverage:** 281,307.46 / 933,396.19 = 0.3014 = reported. ✓
- **Open positions:** 2 in array, openPositions=2; both symbols (AAPL, GLD) have non-zero signed unit totals matching the fill ledger (AAPL +0.02179094; GLD −0.02370978). ✓
- **PnL roll-forward:** realized −63,738.22 + unrealised (+4,255.09 − 201.20 = +4,053.89) + fees 6,919.48 = 66,603.81 = capital 1,000,000 − NAV 933,396.19. ✓
- **Closed symbols:** XOM, IWM, XLE, NVDA all net to zero units across fills; none remain in positions. ✓

## Result

No cash/position mismatch detected. Account, positions, and fill ledger reconcile within rounding.

One-line: Standing settlement clear — NAV 933,396.19 IDR reconciles against cash 933,411.28 and two open positions (AAPL, GLD); no mismatch.