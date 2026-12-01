# Standing Reconciliation — 2026-12-02 00:58

NAV 938,075.02 IDR | Cash 941,040.46 | Gross 286,763.23 | Net -2,965.44 | Open positions 2 (AAPL long 141,898.90; GLD short 144,864.34)

Reconciliation checks:
- CASH - book 941,040.46 IDR vs fills-implied 941,040.46 IDR; diff 0.00 (5.4e-10 raw). Implied = capital 1,000,000.00 + fill cash effect (14 sells +1,848,210.39, 16 buys -1,899,674.15, net -51,463.77) - fees 7,495.77.
- POSITIONS - AAPL long 0.02179093985297899 = fills +0.02179093985297899 (buy fil_mwd8hwod006 @ 6,463,575.25); GLD short 0.023709775007278763 = fills -0.023709775007278764 (1e-18 unit float residue; lots 0.022847996072243058 @ 6,120,721.98 + 0.0008617789350357057 @ 5,883,337.14, wavg 6,112,093.76). XMRUSD, IWM, XOM, NVDA, XLE net 0. No cost field on positions; fill-derived cost reproduces snapshot unrealised P&L (1,051.52 / 52.03).
- ORPHANS - 30 orders, 30 fills; all orders "filled"; every fill.orderId matches exactly one order. 0 orders with no fill, 0 with >1 fill, 0 fills without an order.
- FEE LEDGER - no per-fill fee field exists ("fee" occurs once: account.feesPaid), so per-fill fee sum is not computable here. Account fee total 7,495.76908287916 IDR = cash-identity residual 7,495.76908287862 to 5.4e-10 IDR; fill-level attribution not evidenced.

Observations (not failures):
- All 30 fills carry "currency": "USD" while the book reports in IDR; positions and orders have no currency tag. No check above is affected - notionals tie out exactly in IDR.
- Newest fill fil_mx1fabgw006 at 1795931569040 (2026-11-29 12:52 WIB) is 3 days older than the snapshot date 2026-12-02; no price series in file.

VERDICT - CLEAR: no cash, position, orphan or fee-total mismatch; fees are not itemised per fill.
