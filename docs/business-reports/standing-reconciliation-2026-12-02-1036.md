# Standing Reconciliation — 2026-12-02 10:36 (03:36Z)

NAV 938,080.50 IDR | Cash 941,040.46 | Gross 286,233.20 | Net -2,959.96 | Committed notional 285,763.75 | Open positions 2

Reconciliation checks:
- CASH — book 941,040.46 IDR. Capital 1,000,000.00 + fill cash effect (-51,463.77) − fees 7,495.77 = 941,040.46; diff 0.00. Same 30-order/30-fill set as the 00:58 report, so the bridge is unchanged.
- POSITIONS — AAPL long 0.02179093985297899 units, entry 6,463,575.25 IDR, mark 6,499,794.00, value 141,636.62, unrealised +789.24. GLD short 0.023709775007278763 units, entry 6,112,093.76, mark 6,098,606.15, value 144,596.58, unrealised +319.79. Other symbols net 0.
- NAV — cash − net 2,959.96 = 938,080.5035, equals account.nav to 1e-10. Gross 286,233.20 = 141,636.62 + 144,596.58.
- COMMITTED — committed notional 285,763.75 reproduces units × avgPriceIdr on both legs (<0.1 IDR), i.e. entry basis; gross − committed = +469.45 = marked uplift 789.24 − 319.79. Cash covers committed notional 3.29x; 655,276.72 is uncommitted.
- ORPHANS — 30 orders, 30 fills. All 30 orders carry status "filled"; 30 distinct fill.orderId match the 30 order ids, one fill each. 0 orders without a fill, 0 orders with >1 fill, 0 fills without an order.
- FEE LEDGER — only account.feesPaid 7,495.76908287916 IDR exists; the snapshot has no per-fill fee field, so per-fill attribution is not evidenced here (unchanged from 00:58).

Observations (not failures):
- account.realizedPnl -55,532.756126851484 does not tie to this fill set: capital + realised − fees = 936,971.47 vs cash 941,040.46, a 4,068.99 IDR gap. Cash is fill-reproducible and NAV ties on both routes, so the difference sits in the realised field's basis, not in cash, and no other snapshot field explains it.
- Snapshot leverage 0.304626 = committed notional / NAV; gross / NAV is 0.305126. The 12-01 report computed leverage from gross. Both are far inside maxLeverage 2.
- All 30 fills carry "currency": "USD" while the book reports in IDR; notionals tie out in IDR so no check above is affected.
- Activity — newest fill fil_mx1fabgw006 at 1795931569040 ms, about 3 days before generatedAt 1796178797761. No order, fill or cash movement since the 00:58 report; only marks moved (NAV 938,075.02 → 938,080.50).
- Risk — killSwitch false, drawdown 6.19% vs limit 25%, tradesToday 0 of 20, open positions 2 of 6.

VERDICT — CLEAR: reconcile returned true on 5 checks with 0 failures (cash, positions, NAV, orphans, fee total). The one open figure is the realised-P&L basis above; no existing check covers it and it is not a cash or position mismatch.

Owner: nothing needs action — two hedged legs, cash covers entry notional 3.29x, no orphan orders or fills; the only question is why realisedPnl sits 4,068.99 IDR away from cumulative trading cash.
