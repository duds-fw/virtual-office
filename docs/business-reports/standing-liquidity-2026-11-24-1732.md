# Standing Liquidity Patrol — 2026-11-24 17:32

**Result: clear report on measurable items, with one control finding.** No spread or
liquidity change can be reported from the available data; this is a data-availability
limitation, not a market observation.

## Sources and scope

Read `/home/stocks/state/business-market.json` (date 2026-11-24) for the instrument
universe and data-integrity verdicts, and `/home/stocks/state/business-snapshot.json`
(date 2026-11-24) for account, orders and fills. This is an inter-intake patrol: no
new market data was fetched and no trading action was taken. All amounts are
simulated IDR.

## Instruments and integrity verdicts

The universe has **29 instruments**, of which **26 are tradable**. Three are excluded
by the current data-integrity verdict:

- **NVDA** — `tradable: false`; a 31.5% move on 2026-11-23 exceeds its 0.3 limit
  (`maxMovePct` 0.3148, 301 bars, `ret1d` +31.48%, `ret20d` -23.59%).
- **CL** — `tradable: false`; 114 bars and 51 missing sessions, i.e. 30.9% of
  expected sessions missing.
- **GC** — `tradable: false`; 0 bars, no cached series.

Every other listed instrument carries `tradable: true` with an empty `reasons` array.
The exclusion set is unchanged from the prior patrol; no new integrity failure
appeared in the interval.

## Orders and fills

Counted from the current snapshot: **28 orders and 28 fills**, one fill per order.
Every order is `type: market` and `status: filled`. Account state: NAV 928,144.25,
cash 933,411.28, gross 282,488.57, net -5,267.03, leverage 0.3044, 2 open
positions. No limit or resting order exists in the ledger, and no order is marked
cancelled, rejected or open.

## Control finding

There is no simulation mechanism for market making. Every ledger order is
`type: market` with a single price per fill, and neither source contains spread,
bid, ask, depth or volume fields. **A spread or liquidity change is therefore not
measurable.** Returns (`ret1d`, `ret5d`, `ret20d`) are price-change measures and are
not a substitute for spread or depth; no proxy was used and no spread number is
reported.

**What was checked:** instrument count, per-instrument `tradable` flags and reasons,
order and fill counts, and order types/statuses. **What could not be checked:** any
change in spread, quoted depth or liquidity. Closing this gap requires a source that
publishes bid/ask and depth/time-series data; none is present in the two files
patrolled.
