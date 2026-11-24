# Standing Liquidity Patrol — 2026-11-24 18:52

**Scope.** Inter-intake patrol between scheduled data intakes. Sources read: `/home/stocks/state/business-market.json` (date 2026-11-24, generatedAt 1795517529739) and `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795517529757). All amounts below are simulated IDR; no real funds are at risk. This is a monitoring note, not a trade instruction.

**Headline.** No spread or liquidity change was measurable. This is a control finding, not a clean bill of health: the available data contains no field from which a spread, bid, ask, depth or volume could be derived, so no number is reported and no proxy (such as returns) is substituted. See "Control finding" below.

## What was checked

- **Instrument universe and integrity verdicts.** The market file lists 29 instruments across equities, ETFs, indices, FX, crypto and futures. 26 are `tradable: true`; 3 are `tradable: false` on data-integrity grounds:
  - **NVDA** — 301 bars, `maxMovePct` 0.3148 (`maxMoveAt` 2026-11-23) against a 0.3 limit: a 31.5% move (`ret1d` +31.48%, `ret20d` −23.59%) was judged beyond what a stock can do.
  - **CL** — 114 bars, 51 missing sessions, 30.9% of expected sessions missing.
  - **GC** — 0 bars, no cached series.
  No instrument's verdict changed within this patrol window: one snapshot cannot establish a change, and no earlier patrol baseline is present in the two files read.

- **Order and fill ledger.** The current snapshot contains exactly **28 orders and 28 fills** (a prior patrol's figure of 25 is stale). Every order is `status: filled` and `type: market`, with a single `priceIdr` per fill; every fill carries one `priceIdr` and `units`. There are no resting limit orders, no bid/ask quotes and no quantity-at-price levels. Account state: NAV 928,144.25, cash 933,411.28, gross 282,488.57, leverage 0.304, 2 open positions, killSwitch false.

## Control finding

There is no simulation mechanism for market making. Because every ledger order is `type: market` and the sources carry no spread, bid, ask, depth or volume, **spread and liquidity cannot be measured from the available data**. A patrol can confirm instrument integrity verdicts and order types; it cannot report a spread, a spread widening, or a depth change. Any such figure would be invented. Recording this gap is the actionable output of this patrol: capturing quotes and depth would be required before spread patrol can become a real control.

**Result:** clear on what can be checked; spread/liquidity change unmeasurable — recorded as a control finding.
