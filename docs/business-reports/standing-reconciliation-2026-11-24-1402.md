# Standing settlement patrol — 2026-11-24 14:02

**Result: CLEAR.** No cash or position mismatch found. Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795500129803 = 2026-11-24T06:02:09.803Z), read only. All amounts are simulated IDR.

## Recorded figures
NAV 929,940.5256037496; cash 933,411.2827094197; gross 275,514.4426570637; net -3,470.7571056701418; leverage 0.29627103569681534; realised PnL -63,738.22499143033; fees paid 6,919.480564493683; drawdown 7.005947439625045%; open positions 2.

## What was checked
- **Positions:** AAPL long 0.02179093985297899 @ 6,242,128.32 = 136,021.84277569677 (unrealised -4,825.536732256842); GLD short 0.023709775007278763 @ 5,883,337.14 = 139,492.5998813669 (unrealised +5,423.76789193008). These sum to gross 275,514.44265706367 and net (long 136,021.84277569677 minus short 139,492.5998813669) -3,470.75710567013 — both match the account to floating-point precision. Reported openPositions (2) equals the two position rows.
- **Cash:** cumulative executed sells 1,700,035.5227603775 less buys 1,759,704.7594864646 = -59,669.2367260871; less fees 6,919.480564493683 gives 933,411.2827094192, matching recorded cash 933,411.2827094197 (difference < 1e-6). NAV also ties: 1,000,000 + realised -63,738.22499143033 - fees 6,919.480564493683 + unrealised +598.231159673238 = 929,940.5256037491.
- **Order/fill integrity:** 28 filled orders and 28 fills. Every orderId appears exactly once in fills; each fill's symbol, side, units and price match its order. No duplicate, orphan or missing fill.
- **Fees:** only cumulative `account.feesPaid` = 6,919.480564493683 is recorded. No per-fill or per-order fee fields exist, so no fee is attributed to any individual fill.
- **New activity:** none. Newest fill remains `fil_mwu2xtwj002` at 1795487567779 (02:32:47Z); no order or fill is newer. `refusalCount` 0, `refusals` [].
- **Desk decisions:** six — five "skipped" (three "already at target", two "no entry signal") and one "refused" (CL data integrity: 30.9% of sessions missing).

## Cash versus NAV under the net short
Cash exceeds NAV by 3,470.7571056701, exactly the absolute value of the net exposure -3,470.7571056701418: NAV = cash + net. The short leg (139,492.5998813669) is marked larger than the long leg (136,021.84277569677), so the open book is net short and NAV sits below the settlement cash balance. Cash itself already reflects executed proceeds and fees.

## Not measurable here
No independent custodian statement or intraperiod cash ledger is in the snapshot, so this is an internal consistency check, not external confirmation.
