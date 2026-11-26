# Standing market-making patrol — 2026-11-26 16:10 (office clock, Asia/Jakarta)

Source: `/home/stocks/state/business-market.json` and `/home/stocks/state/business-snapshot.json`
(2026-11-26).

## One-line report

**Nothing to report on spreads, because the office has no spread to report: there is still no
quote mechanism in the simulation.** This is the same absence the two earlier patrols flagged
(2026-11-20 18:51 and 02:18 Jakarta) and the same finding behind the open owner decision
`dec_af90q`; it is recorded again here rather than dropped, and it is unchanged.

## The absence, evidenced

- **Every order in the book is a market order.** 28 orders, 28 of them `type: "market"`, one
  price per fill. There is no order type in the ledger that carries a bid, an ask, a spread, a
  depth figure or a queue position.
- **The market file holds bar-derived statistics only** — `last`, `ret1d/5d/20d`, `maxMovePct`,
  `missingSessions`, `longestHole`, `longestFlatRun` — and no quote fields at all. The integrity
  verdict per instrument (`tradable` plus `reasons`) is a verdict about the *series*, not about
  liquidity.
- The office therefore cannot price, size or justify a quote: there is nothing on record from which
  a spread could be derived, and nothing that would let a fill be judged against a depth it
  consumed.

The consequence is that this patrol can only report an absence. Any spread number it printed would
be invented, and the office does not invent.

## What the market *can* be said to show about liquidity

Within the limits of the data that exists:

- **Coverage:** 26 of 29 instruments are tradable. Three are refused — NVDA (a 31.48% move on
  2026-11-23, beyond the 30% limit for a stock), CL (51 of 167 sessions missing, 30.5%) and GC (no
  cached series). The whole commodity-futures family is unpriced, and the NVDA series is refused
  for exactly the kind of jump a market-making book would most need to quote through.
- **Continuity:** the equity, ETF and crypto families are complete to 2026-11-25 with no missing
  sessions in the crypto family (1,016 bars, none missing); the FX family carries 307 bars with 6
  missing sessions each; the two index series (COMP, NDX) end one session behind at 2026-11-24.
- **Holes and flat runs:** no instrument shows a longest hole beyond 3 sessions (CL, and CL is
  already refused) or a longest flat run above 0 — there is no stale-tape instrument in the file.

## What would change this report

A quote or depth field on the instrument record, or an order in the ledger that is not a market
order — either would make this patrol able to state a spread and a depth instead of an absence.
Until then the honest report is this one, and the choice of what to build or retire sits with the
owner on `dec_af90q`.

Simulated capital. No live broker, no real money.
