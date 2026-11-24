# Standing settlement patrol — 2026-11-24 14:42

Source: `/home/stocks/state/business-snapshot.json` only (`generatedAt` 1795502529757 = 2026-11-24T06:42:09.757Z). **All amounts are simulated IDR.**

**CLEAR — no cash or position mismatch found.**

## What was checked

- **Cash vs NAV.** Cash 933411.2827094197; NAV 929940.5256037496. The book is net short −3470.7571056701418 (GLD short 139492.5998813669 against AAPL long 136021.84277569677). Cash − NAV = +3470.7571056701 = −net. NAV = cash + net exposure: short-sale proceeds are credited to cash while the short is carried as a negative mark, so cash legitimately exceeds NAV by exactly 3470.7571056701. No unexplained cash.
- **Gross/net/exposure.** Gross 275514.4426570637 equals the sum of the two position values; net −3470.7571056701418 equals long minus short. Leverage 0.29627103569681534 = gross / NAV. `openPositions` 2 matches the two positions listed (AAPL, GLD); no phantom or missing position.
- **NAV bridge.** Capital 1000000 + realisedPnl −63738.22499143033 + unrealised −4825.536732256842 and +5423.76789193008 (sum +598.231159673238) − feesPaid 6919.480564493683 = 929940.5256037492 against NAV 929940.5256037496 — a 4e-10 floating-point rounding difference only. `drawdownPct` 0.07005947439625045 matches (capital − NAV) / capital.
- **Orders and fills.** 28 orders, all `status: filled`; 28 fills with 28 distinct fill IDs. Every order has exactly one fill with matching `orderId`, symbol, side, units and price. No duplicate, orphan, missing or repeated fill.
- **Change since prior intake.** The newest fill is still `fil_mwu2xtwj002` at 1795487567779 (02:32:47.779Z), filling `ord_mwu2xtwj001`. **No new order or fill occurred since the prior intake**; `risk.tradesToday` 1 is consistent with that single fill.
- **Fees.** Only the account aggregate `feesPaid` 6919.480564493683 is recorded. There is no per-fill or per-order fee/commission field in the snapshot, so individual fee attribution cannot be made without inventing it; none is made here. The aggregate does close the NAV bridge above.
- **Desk decisions.** Six in total: five `skipped` (three "already at target", two "no entry signal") and one `refused` (`CL-mean_reversion-entry1-period10`, "data integrity: 30.9% of expected sessions missing"). Separately, `refusals` is empty and `refusalCount` 0; noted as a distinct log namespace, not a cash or position break.
