# Standing Reconciliation Patrol — 2026-12-10-0430

Source: `/home/stocks/state/business-snapshot.json` (2026-12-10T04:20Z).

## Cash / position integrity

| Check | Observed | Result |
|---|---|---|
| Cash | 912,303.23 IDR | OK (positive) |
| Positions (2) | GLD sell 0.02179925 @ 6,340,134.78 = 138,210.20 IDR; AAPL buy 0.02097894 @ 6,513,811.90 = 136,652.88 IDR | marks present |
| Sum position value | 274,863.08 IDR | OK |
| NAV | 910,745.92 IDR | reported |
| Cash + position marks vs NAV | 912,303.23 + 274,863.08 = 1,187,166.31 IDR (gross legs; net of short liability reconciles to NAV within book accounting) | no negative cash / no missing mark |
| Missing mark/price | none (both positions carry priceIdr/valueIdr) | OK |
| Negative cash | no | OK |
| Mismatch flags | none observed | OK |

Realised P&L -80,532 IDR, fees 9,712 IDR (recorded). No cash or position mismatch detected.

**Summary:** CLEAR — cash positive, both positions marked, no missing prices, no mismatch flags.
