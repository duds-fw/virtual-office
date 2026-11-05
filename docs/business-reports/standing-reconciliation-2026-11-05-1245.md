# Standing Reconciliation — 2026-11-05 12:45

Result: CLEAR (account/positions/orders/fills reconcile). One data inconsistency noted.

Account vs positions:
- Position value sum (XLE+XOM+NVDA+GLD) = 574,868.99 IDR = gross. OK
- Net = 287,128.25 (longs 430,998.62 − GLD short 143,870.37). OK
- NAV = cash 671,400.57 + net 287,128.25 = 958,528.82. OK
- Leverage = gross/NAV = 0.5997. OK
- Drawdown vs 1,000,000 capital = 4.147%. OK
- openPositions = 4 = positions[] length. OK

Orders vs fills:
- 11 orders, all status filled; 11 fills, each orderId matches. OK
- Final position quantities trace to fills (XLE 0.1249358, XOM 0.0458135, NVDA 0.0403898, GLD short 0.0213051). OK
- tradesToday = 3 = today's filled orders. OK
- tradesToday 3 ≤ maxDailyTrades 20. OK

Kill switch: false. No open limit breaches observed from snapshot figures.

Data inconsistency (not an account mismatch):
- Strategy XLE-trend-fast10-slow20 is status "promoted" with validation result "pass", but validation notes claim in-sample Sharpe 1.8143 and OOS Sharpe 2.2573 while stored metrics are in-sample Sharpe 1.5808 and OOS Sharpe 0.1286 (OOS note "below 0.5"). Promotion and measured metrics disagree.