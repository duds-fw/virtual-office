# Standing Liquidity Patrol — 2026-11-24 20:32

## Verdict

No spread or liquidity change could be measured at this patrol. That is a **control finding**, not a clean bill of health: the two source files contain no market-making simulation and no quote data of any kind. There is nothing in the current state that supports a numerical spread, a depth figure, or a before/after liquidity comparison, and none is reported here.

## What was checked

- **Universe and integrity verdicts** (`/home/stocks/state/business-market.json`, date 2026-11-24): 29 instruments in total, of which 26 carry `tradable: true`. The three exclusions are unchanged and each has a stated reason: NVDA is `tradable: false` because a 31.5% move on 2026-11-23 exceeds its 0.3 limit (`maxMovePct` 0.3148, 301 bars, `ret1d` +31.48%, `ret20d` −23.59%); CL has 114 bars with 51 missing sessions, i.e. 30.9% of expected sessions missing; GC has 0 bars and no cached series. All other instruments carry an empty `reasons` array. `gaps` is empty.
- **Ledger** (`/home/stocks/state/business-snapshot.json`, same date): counted from the current file, there are exactly **28 orders and 28 fills**, and every order is `type: market`, with a single `priceIdr` recorded per fill. A prior patrol's figure of 25 is incorrect for the current snapshot and is not carried forward.

## Finding

Each source contains one price per fill; neither contains bid, ask, mid, spread, depth, quoted size, or traded volume. Every ledger order is a market order, so there is no resting quote whose width or size could widen, tighten, or disappear between scheduled intakes. A spread or liquidity change is therefore **not measurable from the available data**. Returns, bar ranges and notional sizes are price/activity measures, not spread proxies, and were deliberately not substituted. No trade is named in this report; all amounts are simulated IDR and no action is recommended.

## Open question

If spread surveillance is required, the input must first capture bid/ask and depth per instrument. Until such a feed exists, this patrol can verify universe integrity and ledger composition only, and will continue to record the same control finding rather than invent a number.
