# Standing Liquidity Patrol — 2026-11-24 11:02

## Outcome

No spread or liquidity change was measurable this patrol. This is a control finding, not a clean bill of health: the two authoritative state files contain no field from which a bid–ask spread, quoted depth or traded volume could be derived, so no liquidity number is reported and no proxy (for example, a return series) has been substituted. Amounts referenced below are simulated IDR; no individual trade is named.

## What was checked

- `/home/stocks/state/business-market.json` (date 2026-11-24, generatedAt 1795489329734): all 29 instrument records and their data-integrity verdicts.
- `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795489329762): account state, the order ledger and the fill ledger.

**Instruments and integrity verdicts.** 29 instruments are listed; 27 carry `tradable: true` with empty `reasons`, i.e. no integrity finding recorded against them. The two exclusions are unchanged and both are `tradable: false`:

- `CL` — 114 bars, 51 missing sessions, reason "30.9% of expected sessions missing" (30.9% of expected sessions absent).
- `GC` — 0 bars, reason "no cached series"; no series is available to assess.

These exclusions are data-integrity verdicts, not liquidity measurements; they are reported because they bound the instrument set the desk may use.

**Order types.** Every entry in the order ledger is `type: "market"`, and every corresponding fill records a single `priceIdr` execution price. There is no quote, no bid, no ask, no depth and no volume field in either file.

## Control finding

There is no simulation mechanism for market making in this state. Market orders with one price per fill cannot express a two-sided quote, and the market file publishes only derived returns (`ret1d`, `ret5d`, `ret20d`), bar counts and integrity flags — none of which is a spread or depth measure. Consequently a change in spread or liquidity between scheduled intakes **cannot be measured** from the available data. Reporting a spread figure, or presenting a return as a liquidity proxy, would be fabricated.

## Notice

Nothing to report on spread or liquidity direction this tick. Recommend that any future liquidity patrol be sourced from a feed that actually carries top-of-book bid/ask and size; until then this patrol can only confirm instrument coverage and order-type shape, which are unchanged from the current files.
