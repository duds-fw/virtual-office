# Standing settlement patrol — 2026-11-24 15:42

**Result: CLEAR.** No cash or position mismatch found in `/home/stocks/state/business-snapshot.json` (generatedAt 1795506129745). All amounts below are simulated IDR.

Scope: account, positions, orders, fills, decisions, refusals and fees were read from that snapshot only; no other source was used. Prior-intake baseline: newest known fill `fil_mwu2xtwj002` at 02:32:47Z.

## Account reconciliation

NAV 929,940.5256037496; cash 933,411.2827094197; gross 275,514.4426570637; net -3,470.7571056701418; leverage 0.29627103569681534; drawdown 7.005947%; open positions 2; realised PnL -63,738.22499143033; fees paid 6,919.480564493683.

Positions: AAPL long 0.02179093985297899 units at 6,242,128.32 = 136,021.84277569677 (unrealised -4,825.536732256842); GLD short 0.023709775007278763 at 5,883,337.14 = 139,492.5998813669 (unrealised +5,423.76789193008).

- Gross: 136,021.84277569677 + 139,492.5998813669 = 275,514.4426570637 (matches).
- Net: 136,021.84277569677 - 139,492.5998813669 = -3,470.7571056701418 (matches).
- Leverage = gross / NAV; open positions = 2 (both match).
- NAV bridge: 1,000,000 - 63,738.22499143033 + 598.231159673238 unrealised - 6,919.480564493683 fees = 929,940.5256037496 (matches to floating-point precision). No residual.

## Cash versus NAV

Cash exceeds NAV by 3,470.7571056701418, exactly the magnitude of the net short. NAV = cash + signed net exposure: 933,411.2827094197 - 3,470.7571056701418 = 929,940.5256037496. Short-sale proceeds remain in cash while the negative mark on the open GLD short reduces NAV; no margin borrowing or unrecorded cash leg is implied.

## Settlement pairing

28 filled orders, 28 fills, 28 distinct `orderId` links and 28 distinct fill IDs. Every fill matches its order on symbol, side, units, price and timestamp. No orphan, duplicate or partial fill. The newest fill is still `fil_mwu2xtwj002` at 1795487567779 (02:32:47Z): no new order or fill since the prior intake. `risk.tradesToday` is 1.

## Fees and desk decisions

`feesPaid` is an aggregate 6,919.480564493683; no order or fill carries a fee field, so no per-fill fee attribution is available or claimed. Six desk decisions: five skipped (three "already at target", two "no entry signal") and one refused (CL data integrity: 30.9% of expected sessions missing). The `refusals` array is empty and `refusalCount` is 0.

Nothing to remediate.
