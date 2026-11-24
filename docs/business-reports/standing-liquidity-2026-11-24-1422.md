# Standing Liquidity Patrol — 2026-11-24 14:22

**Result: clear on measurable signals; one control finding recorded.** No spread or liquidity change could be measured from the supplied files, so no spread/liquidity exception is raised.

## Scope and inputs

Patrol between scheduled intakes. Read-only review of two current files: `/home/stocks/state/business-market.json` (instrument universe and data-integrity verdicts) and `/home/stocks/state/business-snapshot.json` (account, orders and fills). No state was modified and no simulation was run. All amounts in the snapshot are simulated IDR.

## What was checked

- **Universe:** 29 instruments, of which 27 are marked `tradable: true`. All 27 carry empty `reasons`, and the top-level `gaps` array is empty. Bar counts, `missingSessions`, `longestHole`, `longestFlatRun` and `ageDays` were reviewed across the universe as integrity signals; none of the 27 tradable entries carries an integrity verdict that would remove it from the patrol.
- **Exclusions:** CL — 114 bars, 51 missing sessions, reason "30.9% of expected sessions missing", `tradable: false`. GC — 0 bars, reason "no cached series", `tradable: false`. Both were carried as data-integrity exclusions, not as liquidity observations.
- **Ledger:** 28 orders and 28 fills were reviewed (orchestrator-corrected from an incorrect "25" in the first draft). Every order has `type: "market"` and every fill has a single `priceIdr`, repeated from its order. No order is a quoted or two-sided order.

## Control finding — spread/liquidity is not measurable here

Neither source contains a bid, an ask, a spread, quoted depth or volume field. The market file holds derived bar statistics and returns (`ret1d`, `ret5d`, `ret20d`), not quotes; the ledger holds one market fill price per order. Returns are not a spread proxy and were deliberately not substituted. There is therefore no measurable spread or liquidity series and no current-versus-prior comparison available. Reporting a spread number from these inputs would mean inventing one.

## Conclusion

No spread widening, narrowing or depth change is reportable, because the available data makes such a change unobservable. The actionable item is the measurement gap itself: if spread patrol is expected to yield a quantitative verdict, a future intake must capture bid, ask and depth fields. Until then this patrol can confirm only integrity verdicts and order-type discipline.
