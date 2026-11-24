# Standing liquidity patrol — 2026-11-24 19:32

**Result:** No spread or liquidity change is measurable from the current inputs. That is a control finding, not a clean report: the patrol cannot discharge its spread/liquidity mandate from these files, and no number has been invented to fill the gap.

## What was checked

Direct file reads only (no shell commands) of `/home/stocks/state/business-market.json` (29 instruments, `gaps: []`) and `/home/stocks/state/business-snapshot.json` (account `nav` 928144.2502530223 in simulated IDR, 2 open positions). I reviewed every instrument's `tradable` flag and `reasons` array, bar counts and missing-session fields, and every ledger order's `type` against its matching fill.

## Data-integrity verdicts

26 of 29 instruments are `tradable: true` with empty `reasons`. Three are excluded:

- **NVDA** — `tradable: false`; `maxMovePct` 0.3148 on 2026-11-23 against a 0.3 limit, `ret1d` +31.48%, `ret20d` −23.59%, 301 bars.
- **CL** — `tradable: false`; 114 bars, 51 missing sessions, "30.9% of expected sessions missing".
- **GC** — `tradable: false`; 0 bars, "no cached series".

The remaining series are internally consistent: 15 tradable equity/ETF/index series on 301 bars, 5 FX on 305 bars, and 6 crypto/perp series (five on 1014 bars, XMRUSD on 722); `gaps` is empty.

## Ledger count (corrected)

The CURRENT snapshot contains **28 orders and 28 fills**, and every order is `type: "market"`, each with a single `priceIdr` on its fill. A prior patrol's figure of 25 is stale and is corrected here.

## Why no spread report

Neither source contains bid, ask, spread, depth or volume, and there is no simulation mechanism for market making — every ledger order is a market order at one fill price. No spread, and no change in spread or available liquidity, can therefore be computed between scheduled intakes. The return fields are price-change measures, not quotes, and were not substituted as a proxy. Until quote-level data exists, this patrol can verify instrument integrity and ledger shape only; any spread or liquidity claim would be unsupported.
