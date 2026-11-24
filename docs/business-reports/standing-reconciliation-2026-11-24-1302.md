# Standing settlement reconciliation — 2026-11-24 13:02 local

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 2026-11-24T05:02:09Z). All amounts are simulated IDR.

**Clear: no cash or position mismatch found.**

What was checked:

- **Account:** NAV 929,940.5256037496; cash 933,411.2827094197; gross 275,514.4426570637; net −3,470.7571056701418; leverage 0.29627103569681534; realised PnL −63,738.22499143033; fees paid 6,919.480564493683; drawdown 7.005947439625045%; open positions 2.
- **Positions:** AAPL long 0.02179093985297899 units, value 136,021.84277569677, unrealised −4,825.536732256842; GLD short 0.023709775007278763 units, value 139,492.5998813669, unrealised +5,423.76789193008. Gross = 136,021.84277569677 + 139,492.5998813669 = 275,514.4426570637 (matches). Net = long − short = −3,470.7571056701 (matches). Open-position count matches the two rows.
- **Cash vs NAV:** cash + net = 933,411.2827094197 − 3,470.7571056701 = 929,940.5256037496 = NAV exactly. Because the book is net short, short-sale proceeds exceed the cost of the long; cash therefore sits 3,470.7571056701 **above** NAV, and that excess is the net short exposure, not unencumbered surplus.
- **NAV bridge:** capital 1,000,000 + realised −63,738.22499143033 + unrealised +598.231159673238 − fees 6,919.480564493683 = 929,940.5256037496 (matches to floating precision). Leverage = gross/NAV; drawdown = (1,000,000 − NAV)/1,000,000. All consistent.
- **Order/fill integrity:** 28 orders, all status `filled`; 28 fills with 28 distinct `orderId` values — one distinct fill per filled order, no duplicates, no orphans. Symbol, side, units, price and timestamp agree on every pair. The newest fill is still `fil_mwu2xtwj002` at 2026-11-24T02:32:47Z (`ord_mwu2xtwj001`, GLD sell 0.0008617789350357057 @ 5,883,337.14). No order or fill in the snapshot has a later timestamp: **no new order or fill occurred since the prior intake**.
- **Fees:** only the aggregate `feesPaid` 6,919.480564493683 is recorded. Neither orders nor fills carry a fee field, so per-fill fee attribution is not available from this snapshot and none is invented.
- **Desk decisions:** six — five `skipped` (three "already at target", two "no entry signal") and one `refused` (CL data integrity: 30.9% of sessions missing). `refusals` is empty, `refusalCount` 0; `risk.tradesToday` 1, kill switch false.
