# Standing Liquidity Patrol — 2026-11-24 15:22

**Scope.** Inter-intake patrol of liquidity and spreads, run against the current
state files only: `/home/stocks/state/business-market.json` (generatedAt
1795504929721) and `/home/stocks/state/business-snapshot.json` (generatedAt
1795504929739), both dated 2026-11-24. No other source was used.

**Result — clear.** No spread or liquidity change was measurable from the
available data. This is a data-availability finding, not an assertion that
liquidity was stable. All amounts below are simulated IDR; no individual trade
is named.

## What was checked

- **Instrument universe and integrity verdicts.** 29 instruments are listed; 27
  carry `tradable: true` with empty `reasons`. Two are excluded as untradable:
  **CL** — 114 bars, 51 missing sessions, reason "30.9% of expected sessions
  missing" — and **GC** — 0 bars, reason "no cached series". No other instrument
  has a data-integrity flag. Across the universe, per-instrument `bars`,
  `missingSessions`, longest hole/flat run and data `ageDays` were reviewed;
  these are series-quality measures, not liquidity measures.
- **Order and fill ledger.** Counted exactly from the current snapshot: **28
  orders and 28 fills**, one fill per order. Every order is `type: "market"` and
  `status: "filled"`, and every fill records a single `priceIdr`. (An earlier
  patrol's figure of 25 was incorrect.) No order or fill record carries a bid,
  ask, spread, depth or volume field.

## Control finding

There is no market-making simulation in this state. The ledger models each
execution as a market order filled at one price; neither source file contains
spread, bid, ask, depth or volume data, and no prior patrol observation exists
to diff against. A bid-ask spread therefore cannot be computed and a spread or
liquidity change cannot be measured. Returns (`ret1d`/`ret5d`/`ret20d`) are price
movement and are deliberately **not** used as a proxy — substituting them would
misreport a spread that was never observed. No number is invented.

**Open item for the owner:** if spread or liquidity patrol is required as a
real control, the intake must first persist quoted bid/ask and depth (or an
explicit spread field); this patrol can only verify presence/absence of such
data until then.
