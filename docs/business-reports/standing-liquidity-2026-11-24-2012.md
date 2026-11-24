# Standing liquidity patrol — 2026-11-24 20:12

**Result: no spread or liquidity change was measurable at this tick. This is a control finding, not a clean bill of health.** No notice-worthy spread or liquidity movement can be reported from the available sources, and no number has been invented to fill the gap.

## What was checked

Sources were the current `/home/stocks/state/business-market.json` (generatedAt 1795522329757) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795522329776), both dated 2026-11-24.

**Universe and integrity verdicts.** The market file lists 29 instruments, of which 26 are `tradable: true`; each of those 26 has an empty `reasons` array. Three are excluded by their own data-integrity verdict: NVDA (`tradable: false` because a 31.5% move on 2026-11-23 exceeds its 0.3 limit; maxMovePct 0.3148, 301 bars, ret1d +31.48%, ret20d -23.59%), CL (114 bars, 51 missing sessions, 30.9% of expected sessions missing), and GC (0 bars, no cached series). The verdicts are unchanged from the prior intake; `gaps` is empty.

**Order and fill inspection.** The current snapshot contains exactly 28 orders and 28 fills — not 25 as an earlier patrol recorded. Every order is `type: "market"` and `status: "filled"`; every fill carries one `priceIdr` and a 1:1 `orderId` back to its order. There are no limit or resting orders, no partial fills and no pending orders. The account shows 2 open positions, NAV 928,144.25 and cash 933,411.28 in simulated IDR. No individual trade is named here.

## Finding

Spread and liquidity cannot be measured here. Neither source contains spread, bid, ask, depth or volume fields, and there is no market-making simulation mechanism: ledger orders are market orders with a single fill price each. Price returns (`ret1d`, `ret20d`) are price-history measures, and `missingSessions` is a data-integrity measure; neither is a liquidity or spread proxy, so neither was substituted. Consequently this patrol cannot assert widening, tightening, depth gain or depth loss, and cannot compare a spread against a prior tick.

To make this patrol measurable, a source would need quote-level bid/ask and depth, or a simulator that records quoted spreads. Until then, each tick should record this absence as a standing control finding.
