# Standing Settlement Patrol — 2026-12-10 19:18 UTC

Source: `/home/stocks/state/business-snapshot.json` (2026-12-10 snapshot).

## Cash / position integrity
- NAV: **905,990.95 IDR**
- Cash: **1,042,013.52 IDR**
- Gross exposure: **136,022.57 IDR** | Net: **-136,022.57 IDR**
- Committed notional: 136,022.57 IDR | Leverage: 0.1501x
- Realised PnL: -83,470.68 IDR | Fees paid: 10,538.37 IDR
- Open positions (reported): **1**

## Reconciliation checks
- Cash + net position value = 1,042,013.52 + (-136,022.57) = **905,990.95 IDR = NAV** ✓
- Gross == |net| == committed notional (136,022.57) for single short position ✓
- Position count matches: 1 position (GLD short) = openPositions 1 ✓
- Position value: 0.02098774909824573 × 6,481,046.25 = 136,022.57 IDR = reported valueIdr ✓
- Unrealised PnL 0 (price == avgPrice) ✓
- Orders/fills on record: 30/30 (no orphan mismatch evident); trades today 0.

## Mismatches
- **None detected.**

## Verdict
CLEAR — cash, position value, NAV, gross/net and position count reconcile. No settlement/cash-integrity mismatch.
