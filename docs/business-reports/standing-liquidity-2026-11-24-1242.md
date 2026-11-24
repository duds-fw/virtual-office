# Standing liquidity patrol — 2026-11-24 12:42

**Result: no spread or liquidity change was measurable from the available files. This is a control finding, not a statement that spreads were unchanged.**

This patrol read the current `/home/stocks/state/business-market.json` and `/home/stocks/state/business-snapshot.json` (both dated 2026-11-24). The market file contains 29 instruments; 27 are currently marked `tradable: true` with empty `reasons`. The two exclusions are unchanged in the current file: `CL` has 114 bars, 51 missing sessions and the integrity verdict `30.9% of expected sessions missing`; `GC` has 0 bars and `no cached series`. Both are `tradable: false`. The market file's `gaps` array is empty.

The snapshot account shows NAV 929,940.53 IDR, cash 933,411.28 IDR, gross 275,514.44 IDR, net -3,470.76 IDR, leverage 0.296, realised P&L -63,738.22 IDR, fees 6,919.48 IDR, drawdown 7.01%, two open positions and `tradesToday: 1`. All amounts are simulated IDR. I inspected all 28 ledger orders and their 28 fills: every order is `type: "market"`, and every fill records a single `priceIdr`. No limits, quotes or resting liquidity are represented.

Control finding: there is no market-making simulation mechanism here. Neither source contains `spread`, `bid`, `ask`, `depth` or `volume` fields, so a bid-ask spread or depth/liquidity change cannot be measured between scheduled intakes. Returns (`ret1d`, `ret5d`, `ret20d`) and last prices are price-history measures, not spread or liquidity proxies, and were not substituted. No trade is named in this patrol.

Required follow-up is upstream: capture two-sided quotes and depth, or record explicit market-making quotes, before future patrols can report spread/liquidity changes. Until then, the correct patrol status is "not measurable", not "clear".
