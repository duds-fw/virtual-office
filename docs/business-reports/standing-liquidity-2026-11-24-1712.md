# Standing liquidity patrol — 2026-11-24 17:12

**Verdict: clear as far as the data permits.** No spread or liquidity change was measurable during this patrol. That is a data-coverage finding, not an assertion that markets were unchanged.

## What was inspected

- `/home/stocks/state/business-market.json` (date 2026-11-24, generated at 1795511529771): all **29 instruments** and their per-instrument data-integrity verdicts. **26 are tradable**. Three are excluded:
  - **NVDA** — `tradable: false`; a 31.5% move on 2026-11-23 exceeds its 0.3 limit (`maxMovePct` 0.3148, `maxMoveAt` 2026-11-23; 301 bars; `ret1d` +31.48%, `ret20d` −23.59%).
  - **CL** — `tradable: false`; 114 bars with 51 missing sessions, reported as 30.9% of expected sessions missing.
  - **GC** — `tradable: false`; 0 bars, "no cached series".
  - `gaps` is empty. The remaining 26 instruments carry empty `reasons` arrays and `tradable: true`.
- `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generated at 1795511529790): account, orders and fills. The current snapshot contains **28 orders and 28 fills** (a prior patrol's figure of 25 was wrong). Every one of the 28 orders has `type: "market"`; each fill records a single execution price, units and timestamp. Simulated IDR amounts only. The account shows 2 open positions, NAV 928144.2502530223 IDR, cash 933411.2827094197 IDR, gross 282488.5695660438 IDR and leverage 0.3043584760548097; risk `killSwitch` is false and `tradesToday` is 1. These are ledger facts, not market-depth observations.

## Control finding

There is no market-making simulation in this environment. Every ledger order is `type: market` with one price per fill, and neither source contains a bid, ask, spread, quoted depth, volume or order-book snapshot. A spread — or a change in spread or available liquidity between scheduled intakes — therefore **cannot be measured** from these files. Returns, price moves, notional size and fill prices are not substitutes: they describe realised outcomes, not the two-sided quoted market. No spread figure is reported here, and no proxy number has been invented.

## What would close the gap

A captured quote stream (bid, ask, size at each level) per instrument per intake, retained alongside the ledger, would allow a genuine spread and depth comparison. Until such a record exists, this patrol can verify instrument coverage, integrity verdicts and order types only — and should continue to report the measurement gap explicitly rather than infer quiet conditions from the absence of evidence.
