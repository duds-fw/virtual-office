# Standing Liquidity Patrol — 2026-11-24 14:02

## Outcome

No spread or liquidity change is measurable from the available data, so there is no market-making event to escalate between scheduled intakes. This is recorded as a **control finding**, not a clean bill of health: neither source file carries bid, ask, spread, depth or volume, and no simulation mechanism exists to produce them. No proxy (for example realised returns or price moves) has been substituted for a spread, because those measure direction and magnitude, not the cost or availability of liquidity.

## What was checked

- **Instrument universe** (`state/business-market.json`, date 2026-11-24, generatedAt 1795500129779): 29 instruments, 27 tradable. Exactly two exclusions, both untradable on data-integrity grounds — **CL** (114 bars, 51 missing sessions; verdict "30.9% of expected sessions missing") and **GC** (0 bars; verdict "no cached series"). The `gaps` array is empty. The integrity fields actually present are bar counts, missing-session counts and series recency; there is no quote or size field.
- **Account and ledger** (`state/business-snapshot.json`, date 2026-11-24, generatedAt 1795500129803): NAV 929,940.53, cash 933,411.28, gross 275,514.44, leverage 0.296, drawdown 7.01%, two open positions, risk kill switch off. All amounts are simulated IDR.
- **Order and fill records**: every ledger order is `type: market`; each fill records units and a single `priceIdr`, with no bid, ask, spread or depth. There is no resting or limit quote to inspect and no second price to difference, so a quoted spread cannot be derived and no before/after liquidity observation can be formed across patrol ticks.

## Control finding and open question

Because the inputs expose only one transaction price per fill, this patrol cannot detect a widening or narrowing spread, nor a change in available depth. Closing the gap requires a source that publishes two-sided quotes or size at level; absent that, the recurring patrol can only re-confirm the universe, integrity verdicts and order-type census. Open question for the owner: should the standing task be re-scoped to data-integrity monitoring until a two-sided quote source exists?
