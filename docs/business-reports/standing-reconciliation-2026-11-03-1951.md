# Standing Reconciliation — 2026-11-03 19:51

Source: /home/stocks/state/business-snapshot.json (generatedAt 1793706668087)
Capital 1,000,000 IDR. Risk kill switch: false.

## Account summary
- NAV 981,640.95 | Cash 693,162.61 | Gross 583,150.45 | Net 288,478.34
- Leverage 0.5941 | Realized PnL -2,374.02 | Fees 1,799.42 | Drawdown 1.84%
- Open positions 4 | Trades today 2/20

## Reconciliation checks

1. Orders vs fills — PASS
   6 orders, all status=filled; 6 fills each referencing a valid orderId; 1:1.

2. Fill notional math — PASS
   Every fill units x priceIdr == order notionalIdr (GLD buy/sell, NVDA, XOM, XLE).

3. Positions vs fills — PASS
   Net units per symbol match fills (XLE 0.118043, XOM 0.044141,
   NVDA 0.040390, GLD -0.022464). Position count 4 = account.openPositions.

4. Cash reconciliation — PASS
   1,000,000 + net trade flow -305,037.97 - fees 1,799.42 = 693,162.61.

5. NAV reconciliation — PASS
   1,000,000 + realized PnL -2,374.02 - fees 1,799.42 + unrealized -14,185.61
   = 981,640.95.

6. Gross exposure — PASS
   Sum of |position valueIdr| 583,150.45 = account.gross.

7. Net exposure — PASS
   Longs - short GLD = 288,478.34 = account.net.

8. Leverage — PASS
   gross/NAV = 0.5941 = account.leverage.

9. Drawdown — PASS
   1 - NAV/capital = 1.84% = account.drawdownPct.

10. Trades today — PASS
    risk.tradesToday 2 equals GLD round-trip orders dated 2026-11-03.

11. Risk limits — PASS
    Open positions 4 <= 6; trades 2 <= 20; min notional 5,000 IDR respected;
    leverage 0.59 <= 2; drawdown 1.84% <= 25%.

## Verdict
All 11 checks PASS. No reconciliation discrepancies found.
Positions are mark-to-market below fill prices (unrealized -14,185.61 IDR).
"