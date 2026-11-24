# Standing settlement patrol — 2026-11-24 11:42

**CLEAR — no cash or position mismatch found.** Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795491729749 (2026-11-24T03:42:09.749Z). All amounts below are simulated IDR.

## NAV and cash bridge
NAV 929,940.5256037496; cash 933,411.2827094197; capital 1,000,000. The bridge closes: 1,000,000 + realised PnL (−63,738.22499143033) − fees paid (6,919.480564493683) + unrealised PnL (+598.231159673238) = 929,940.5256037492, a 4e-10 residual from floating-point rounding. Unrealised is AAPL −4,825.536732256842 plus GLD +5,423.76789193008. Drawdown 0.07005947439625045 equals (1,000,000 − NAV)/1,000,000.

Cash exceeds NAV by 3,470.7571056701, exactly the absolute net exposure. The book is net short: the GLD short mark 139,492.5998813669 exceeds the AAPL long mark 136,021.84277569677. Short-sale proceeds are credited to cash but carry an obligation to repurchase, so cash is not free equity; NAV = cash + net = cash + long mark − short mark. Gross 275,514.4426570637, net −3,470.7571056701418, leverage 0.29627103569681534 (gross/NAV, 29.63%), within configured limits.

## Positions and settlement pairing
`openPositions` 2 matches two position rows. Units tie to unclosed fills: AAPL long 0.02179093985297899 from `fil_mwd8hwod006`; GLD short 0.023709775007278763 = 0.022847996072243058 (`fil_mwokutrj006`) + 0.0008617789350357057 (`fil_mwu2xtwj002`). Earlier IWM and XOM round-trips are flat. Position values sum to gross and difference to net within 1e-11.

All 28 orders carry status `filled`; all 28 fills have distinct fill IDs and distinct orderIds, exactly one fill per filled order, matching symbol, side, units, price and timestamp. No duplicate, orphan or unmatched fill.

## Fees and intake delta
Only the aggregate `feesPaid` 6,919.480564493683 is recorded. No order or fill carries a fee field, so per-fill fee attribution is not possible and none is asserted. No new order or fill since the prior intake: the newest remains `fil_mwu2xtwj002` at 1795487567779 (02:32:47Z), and `risk.tradesToday` 1 agrees.

## Non-settlement observation
`refusals` is empty and `refusalCount` 0, yet `decisions` contains one `refused` entry (CL, data integrity: 30.9% of expected sessions missing) and several strategy `validation.refused` records stamped 03:42:09Z. That is a classification gap in the snapshot, not a cash or position break.
