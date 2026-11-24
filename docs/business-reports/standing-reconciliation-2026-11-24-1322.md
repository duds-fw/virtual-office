# Standing settlement patrol — 2026-11-24 13:22

**Clear report: no cash or position mismatch found.** Source: `state/business-snapshot.json`, date 2026-11-24, generatedAt 1795497729775 (05:22:09Z). All amounts are simulated IDR.

## What was checked

**NAV and cash.** NAV 929,940.5256037496; cash 933,411.2827094197. Cash exceeds NAV by 3,470.7571056701, exactly the magnitude of net exposure −3,470.7571056701418. The identity cash + net = NAV holds to floating-point precision. The book is net short, so short-sale proceeds sit in cash while the short's negative mark-to-market is carried as a liability inside NAV; that is why cash is greater than NAV. The cash is funded by the short leg, not idle equity.

**Gross/net exposure and leverage.** AAPL long 136,021.84277569677 plus GLD short 139,492.5998813669 gives gross 275,514.4426570637 (matches). Long minus short gives net −3,470.7571056701 (matches). Gross/NAV = 0.29627103569681534 (matches reported leverage).

**Open positions.** 2, agreeing with `account.openPositions`: AAPL buy 0.02179093985297899 at 6,242,128.32 (unrealised −4,825.536732256842) and GLD sell 0.023709775007278763 at 5,883,337.14 (unrealised +5,423.76789193008). Cumulative signed fill units reproduce both positions exactly (AAPL +0.02179093985297899, GLD −0.023709775007278763). Unrealised total +598.231159673238.

**Realised PnL, fees, NAV bridge.** Capital 1,000,000 + realisedPnL −63,738.22499143033 − feesPaid 6,919.480564493683 + unrealised 598.231159673238 = 929,940.5256037492, equal to NAV within 4e-10. Drawdown 7.005947439625045% equals (1,000,000 − NAV)/1,000,000.

**Order/fill matching.** 28 orders, all `filled`; 28 fills. Every orderId appears on exactly one fill with matching symbol, side, units, price and timestamp. No duplicate, missing or orphan fill. No new order or fill since the prior intake: the newest fill is still fil_mwu2xtwj002 at 02:32:47Z (GLD sell, 0.0008617789350357057 units, notional 5,070.136014965214), and `risk.tradesToday` = 1 is consistent. The snapshot was generated 2h49m later.

**Fees.** `feesPaid` is an account-level aggregate only. No order or fill record carries a per-fill fee field, so no per-fill fee attribution can be derived from this snapshot and none is asserted here.

**Desk decisions.** Six: five `skipped` (three "already at target" — GLD, AAPL, GLD-02; two "no entry signal" — XOM, XMRUSD) and one `refused` (CL, "data integrity: 30.9% of expected sessions missing"). `refusals` is empty and `refusalCount` 0; the CL refusal is recorded only under `decisions`. That is a recording distinction, not a settlement mismatch.
