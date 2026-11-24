# Standing liquidity patrol — 2026-11-24 12:02

**Result: no spread or liquidity change was measurable, and none is claimed.** This tick is a control finding, not a clean bill of health. The two authorised sources contain no quote-level data, so the patrol cannot detect a widening spread, thinning depth, or any change between scheduled intakes. Nothing in this report should be read as a liquidity measurement or as a trading recommendation.

## What was checked

- **Instrument universe** (`/home/stocks/state/business-market.json`, generatedAt 1795492929721): all 29 instruments and their integrity verdicts. 27 are tradable with empty `reasons` arrays and non-empty cached series; bar counts range from 300 to 1014, with a small refreshed group at 301 or 305 bars dated to 2026-11-23 and the remainder dated to 2026-11-20. The `gaps` array is empty.
- **Exclusions (2, both untradable):** CL — 114 bars, 51 missing sessions, reason "30.9% of expected sessions missing"; GC — 0 bars, reason "no cached series". These verdicts are unchanged as recorded in the current file and are the only integrity flags in the universe.
- **Order ledger** (`/home/stocks/state/business-snapshot.json`, generatedAt 1795492929743): all 28 orders and all 28 matching fills, every order `status: filled` and every order `type: market`, each carrying a single `priceIdr` per fill. The account shows 2 open positions; all amounts are simulated IDR against 1,000,000 simulated IDR capital.

## Control finding

Neither source contains a spread, bid, ask, depth, volume, or size-at-price field. Every ledger execution is a market order resolved at one price, so there is no quoted pair from which a bid-ask spread could be derived, and no depth measure that could be compared across ticks. Returns, `maxMovePct`, notional, or fill-price differences are price movement and execution records — not liquidity proxies — and have not been substituted here.

To make this patrol measurable, an intake would need to capture bid, ask and quoted sizes with timestamps, or explicit slippage/depth telemetry attached to each fill. Until such a feed exists, the honest report each tick is: integrity verdicts reviewed, order types confirmed, spread and liquidity change not measurable from available data.
