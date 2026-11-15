# Standing Settlement Patrol — 2026-11-16 03:12

Source: /home/stocks/state/business-snapshot.json (date 2026-11-16, generatedAt 1794769969717).

Result: CLEAR — no cash or position mismatch.

Checks (all pass):
- cash + gross = 655926.73 + 282441.81 = 938368.55 = nav
- sum(position valueIdr) = 282441.81 = gross (2 positions)
- openPositions (2) = positions length (2)
- leverage = gross/nav = 0.3009924152 (matches)
- nav = capital 1,000,000 + realizedPnl -57186.75 + unrealisedPnl 796.91 - feesPaid 5241.61 = 938368.55 (matches)
- net units per symbol from fills reconcile to open positions (AAPL 0.0217909399, XOM 0.0452373933); GLD/NVDA/IWM/XLE net to zero with no open position
- AAPL unrealisedPnl 796.91 = position value 141644.29 - cost basis 140847.38 (matches); XOM unrealised 0
- orders (21) = fills (21), each fill orderId present in orders

No action required.
