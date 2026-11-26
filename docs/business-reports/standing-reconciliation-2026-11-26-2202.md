# Standing settlement patrol — 2026-11-26 22:02 (office clock)

VERDICT: CLEAR — no cash/position mismatch; NAV identity closes at zero residual and 28/28 orders pair to fills.
No cash/position mismatch found in this snapshot. Nothing changed versus the verified 21:52 baseline: 28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687%.

## NAV identity
- cash 933,411.28 IDR + signed position value (AAPL +142,113.82, GLD −142,395.23 = net −281.41) = NAV 933,129.87 IDR; residual ~0 IDR (floating-point only).
- Reported net −281.41 matches signed position value; gross 284,509.04 matches sum of absolute position values.

## Cash vs ledger bridge
- capital 1,000,000 IDR; realized PnL −63,738.22; fees paid 6,919.48 IDR.
- cash − (capital + realized PnL − fees) = 933,411.28 − 929,342.29 = 4,068.99 IDR gap; consistent with net open-position entry cash flow, but no explicit field confirms the composition.
- No opening-cash or cash-ledger field: the full opening→closing bridge is not reconstructable and is not asserted.

## Positions priced
- AAPL buy 0.02179093985297899 @ 6,521,692.78 IDR = 142,113.82 IDR; unrealised +1,266.44.
- GLD sell 0.023709775007278763 @ 6,005,760.45 IDR = 142,395.23 IDR; unrealised +2,521.14.

## Orders vs fills
- 28 orders, all status filled; 28 fills reference those same 28 IDs — 28/28 pairing, no orphan or duplicate.

## PnL and fees
- realized PnL −63,738.22 IDR; fees paid 6,919.48 IDR; unrealised total +3,787.57 IDR.

## Drawdown vs peak
- drawdownPct 6.687% vs 25% code-enforced limit — within limit. No peak-NAV field: peak-to-trough reconstruction is not reconstructable/not asserted; reported percentage taken as given.

## Limits (code-enforced only)
- one instrument ≤20% NAV; whole book ≤100% NAV; leverage ≤2x (reported 0.305); drawdown ≤25% (reported 6.687%); max day loss 5%; at most 6 positions (reported 2); 20 trades/day; one order ≤20% NAV. No day-loss field: the 5% check is not reconstructable/not asserted.

## Boundaries and next actions
- Live trading OFF, real capital OFF, external publishing OFF — unchanged.
- Next: obtain explicit opening-cash, cash-ledger, peak-NAV and day-loss fields so those three bridges become assertable; no action needed on current figures.
