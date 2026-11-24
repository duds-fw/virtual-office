# Standing liquidity patrol — 2026-11-24 18:12

**Result: clear. No spread or liquidity change was measurable from the available data.**

Sources read in full for this tick: `/home/stocks/state/business-market.json` (instrument verdicts) and `/home/stocks/state/business-snapshot.json` (account, orders, fills). Both are dated 2026-11-24 with generatedAt 1795515129812 / 1795515129832.

## What was checked

- **Instrument universe and integrity verdicts:** 29 instruments are listed; 26 are tradable and 3 are excluded. The exclusions are unchanged from the current file: NVDA is `tradable: false` because a 31.5% move on 2026-11-23 exceeds its 0.3 limit (`maxMovePct` 0.3148 on 301 bars; `ret1d` +31.48%, `ret20d` -23.59%); CL has 114 bars with 51 missing sessions (30.9% of expected sessions missing); GC has 0 bars and no cached series. Every other instrument carries `tradable: true` and an empty reasons list.
- **Order and fill ledger:** the current snapshot holds exactly 28 orders and 28 fills. All 28 orders are `type: "market"`, all are `status: "filled"`, and each fill carries one `priceIdr`. A previous patrol recorded 25; that figure is wrong and is corrected here to 28.
- **Account state:** NAV 928144.2502530223 IDR, cash 933411.2827094197 IDR, gross 282488.5695660438 IDR, net -5267.032456397457 IDR, leverage 0.3043584760548097, 2 open positions, realized PnL -63738.22499143033 IDR, fees paid 6919.480564493683 IDR, drawdown 7.19%. All amounts are simulated IDR.

## Control finding

There is no simulation mechanism for market making in these sources. Every ledger order is `type: "market"` with a single price per fill, and neither file contains spread, bid, ask, depth or volume fields. A spread, or a change in liquidity, therefore **cannot be measured or compared** on this patrol. Returns (`ret1d`, `ret5d`, `ret20d`) are price-change fields and are not a spread proxy; no such substitution has been made, and no spread number is reported. This absence is a standing data-control gap, not a zero spread: until a source publishes quoted bid/ask depth, this patrol can only confirm catalogue integrity and ledger consistency, not market quality.

**Noticeable spread or liquidity change: none measurable. Control finding: unresolved — spread/depth data unavailable.**
