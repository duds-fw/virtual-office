# Standing Settlement Patrol — Reconciliation 2026-11-24 10:42 intake

**Source:** `/home/stocks/state/business-snapshot.json` (`generatedAt` 1795488129746). All amounts are simulated IDR.

**Result: CLEAN — no cash or position mismatch found.**

## Account reconciliation
NAV 929,940.53; cash 933,411.28; gross 275,514.44; net −3,470.76; leverage 0.29627; realised PnL −63,738.22; fees paid 6,919.48; drawdown 7.0059%; open positions 2; tradesToday 1.

- Gross ties exactly to the two marked positions: AAPL long 136,021.84 + GLD short 139,492.60 = 275,514.44. Net ties: 136,021.84 − 139,492.60 = −3,470.76. Leverage ties: gross / NAV = 0.29627. `openPositions = 2` matches the positions array.
- NAV bridge ties: 1,000,000 capital − 63,738.22 realised − 6,919.48 fees + 598.23 unrealised (AAPL −4,825.54, GLD +5,423.77) = 929,940.53. Drawdown ties: 70,059.47 / 1,000,000 = 7.0059%.

## Cash versus NAV — short proceeds
Cash exceeds NAV by exactly 3,470.76, the net short exposure. The GLD short credits 139,492.60 of sale proceeds to cash but is carried as a −139,492.60 liability in NAV; the AAPL long of 136,021.84 offsets most of it. Hence NAV = cash + net (933,411.28 − 3,470.76 = 929,940.53). This is expected accounting, not a break.

## Newest order and fill
`ord_mwu2xtwj001` / `fil_mwu2xtwj002`: GLD sell 0.0008617789350357057 units @ 5,883,337.14 = 5,070.14, 9m22s before the snapshot, backed by promoted strategy `GLD-momentum-lookback30-threshold0`. Fill units, price and side match the order exactly. GLD short units reconcile: 0.022847996072243058 + 0.0008617789350357057 = 0.023709775007278763. The incremental 5,070.14 of proceeds raised cash and the short liability equally; NAV at the order's risk check (929,950.67) exceeds final NAV by 10.14.

## Order/fill integrity and strategy coverage
28 orders, all `filled`; 28 fills, 1:1 `orderId` match. No fill without an order, no filled order without a fill. Both open positions have promoted strategies (`AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`); no orphan position remains. Four historical orphan exits (IWM, XOM, GLD cover, NVDA) were all risk-reducing `reduceOnly` closes.

## Fees and limits
Fills carry **no per-fill fee field** — only aggregate `feesPaid` 6,919.48 is recorded. The 10.14 NAV gap is consistent with a fee on the newest fill but cannot be attributed from this snapshot. `refusals` empty, `refusalCount` 0; one decision-level refusal (CL strategy: 30.9% of sessions missing). Not measurable here: per-fill fee attribution and cash movements preceding this snapshot.
