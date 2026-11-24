# Standing Liquidity Patrol — 2026-11-24 11:22

## Outcome

No spread or liquidity change was measurable this tick. Neither source exposes a bid, ask, spread, depth or volume field, so this patrol records a control finding rather than a liquidity reading. No number has been invented and no proxy has been substituted: the returns, price ranges and notionals in these files are not spreads and are not used as such.

## What was checked

- `/home/stocks/state/business-market.json` (date 2026-11-24, generatedAt 1795490529713): all 29 instrument records and their data-integrity verdicts. 27 are tradable. The two exclusions are CL (futures / commodity, alphavantage): 114 bars, 51 missing sessions, untradable with reason "30.9% of expected sessions missing"; and GC (futures, alphavantage): 0 bars, untradable with reason "no cached series". Every tradable record carries `tradable: true` with an empty `reasons` list, and `gaps` is empty. The fields present are bar counts, last price, 1/5/20-day returns, max move, missing-session counts, age and the tradability verdict — none is a quote or depth measure.
- `/home/stocks/state/business-snapshot.json` (date 2026-11-24): the account block (NAV 929,940.53, cash 933,411.28, gross 275,514.44, leverage 0.30, two open positions), the orders array and the fills array. Every ledger order is `type: "market"` and `status: "filled"`, and each fill carries exactly one `priceIdr`. There is no bid, ask, quoted size, depth or volume anywhere in either file.

## Control finding

A market-making patrol exists to catch a widening spread or thinning depth between scheduled intakes. That measurement is impossible with the current schema: market orders store a single fill price per execution, and the market file stores only bar-level prices and returns. Comparing successive returns or fill prices would describe price movement, not bid/ask width or available size, and would be a fabricated liquidity claim. The finding is therefore an instrumentation gap, not a clean bill of health: spread and depth are unobserved, not confirmed stable.

## Changes meriting notice

None reportable. No integrity verdict changed at this tick: the same 27 instruments remain tradable and the same two remain excluded on the stated grounds.

## Recommendation

Treat each standing-liquidity patrol as "not measurable" until intake persists bid, ask, depth or volume per instrument or per order. All amounts stated are simulated IDR.
