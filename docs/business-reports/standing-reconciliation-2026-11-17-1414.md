# Standing Reconciliation Patrol — 2026-11-17 14:14

Source: `state/business-snapshot.json` (2026-11-17, generatedAt 1794895969789) cross-checked against the ledger of record `state/portfolio.json` (createdAt 1793560499531 = first fill timestamp, so the 22 fills are the complete ledger history, not a truncated window). Simulation only; no live capital or real-money credentials involved.

**Settlement clear: cash IDR 793,483.94 ties to the ledger; 22 orders, all filled (0 rejected, 0 pending/unsettled); 1 open position (AAPL), no mismatch.**

## Figures (IDR)

| Item | Value |
|---|---|
| Cash | 793,483.943489764 |
| Net equity / NAV | 933,848.3218039601 |
| Gross = net exposure | 140,364.37831419616 (leverage 15.03%) |
| Capital | 1,000,000 |
| Realised PnL | −60,151.396956456316 |
| Fees paid | 5,517.280045826245 |
| Unrealised PnL | −483.0011937574552 (drawdown 6.615%) |
| Orders | 22 total — 22 filled, 0 rejected, 0 unsettled |
| Fills | 22 — 1:1 with orders |
| Open positions | 1 (account.openPositions = 1 = positions[] length) |

## Integrity checks (recomputed from the fills)

1. **Cash ties to the ledger**: capital 1,000,000 + net fill cash flow (−200,998.7764655; sells 1,278,820.6232243 − buys 1,479,819.3996898) − fees 5,517.2800458 = 793,483.9434887 vs recorded cash 793,483.9434898 (Δ ≈ 1e-9).
2. **Realised PnL ties**: sell proceeds 1,278,820.6232243 − closed-position cost 1,338,972.0201818 = −60,151.3969575 vs recorded −60,151.396956456316 (Δ ≈ 1e-9).
3. **NAV identity**: cash 793,483.94 + gross 140,364.38 = 933,848.32 = NAV; and 1,000,000 − 60,151.40 − 5,517.28 − 483.00 = 933,848.32.
4. **Position book ties to fills**: net fill units per symbol leave AAPL 0.02179093985297899 open; XOM, XLE, NVDA, IWM, GLD flat (residual ≤ 3e-18 units, float rounding only).
5. **Position valuation**: 0.02179093985297899 units × mark 6,441,410.02 = 140,364.38 value; entry avg 6,463,575.25 → cost 140,847.38; value − cost = −483.00 = recorded unrealised PnL.
6. **Order/fill pairing**: every fill's orderId matches an order with identical symbol, side, units and price; every order's notional = units × price.
7. **Equity-curve continuity**: the final point (2026-11-17, t 1794895969749) equals the snapshot account fields exactly (nav 933,848.3218039601, cash 793,483.943489764, gross/net 140,364.37831419616). The 11-14, 11-15 and 11-16 points carry identical marks (no trades, marks held flat).

## Note

The snapshot carries no dedicated reconciliation, settlement or mismatch field (none present in the schema), so every check above was recomputed from the fill ledger rather than read from a status flag. Nothing was outstanding, short or double-counted at the time of this patrol.
