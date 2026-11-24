# Standing Liquidity Patrol — 2026-11-24 13:02

## Result

No spread or liquidity change is measurable from the available data. This patrol is a **clear report on measured market conditions, with one control finding** recorded below: the office ledger does not capture the inputs a liquidity patrol requires. Nothing in this tick supports a claim that a spread widened, tightened, or that depth changed.

## What was checked

- `/home/stocks/state/business-market.json` (date 2026-11-24): all **29 instruments** and every data-integrity verdict. **27 are tradable**; two are excluded — **CL** (114 bars, 51 missing sessions, "30.9% of expected sessions missing", untradable) and **GC** (0 bars, "no cached series", untradable). `gaps` is empty. The tradable set spans equities, ETFs, indices, FX, crypto and futures.
- `/home/stocks/state/business-snapshot.json` (date 2026-11-24): account state and the full order and fill ledgers. NAV 929,940.53, cash 933,411.28, gross 275,514.44, net -3,470.76, leverage 0.296, two open positions (AAPL long, GLD short), one trade today, kill switch off. All amounts are simulated IDR.
- Order types: every recorded order is `type: market`, and every fill carries exactly one `priceIdr`. There are no resting/limit orders and no partial-fill ladders in the ledger.

## Control finding

Neither source contains `spread`, `bid`, `ask`, depth or volume fields. The market file carries bar-level last prices and returns (`ret1d`, `ret5d`, `ret20d`), bar counts, missing-session counts and `maxMovePct` against a configured move limit; the snapshot carries one realised fill price per order. None of these is a spread or a depth observation, and substituting returns or price dispersion for a spread would be a false proxy. There is no simulation mechanism for market making in this environment, so there is no quoted two-sided book to patrol.

Consequently this patrol could verify instrument tradability and integrity verdicts and confirm ledger order type, but **could not measure a spread or a liquidity change** — not a zero change, an unmeasurable one.

## Open question

To make this patrol substantive, a source would need to publish bid/ask or depth per instrument (or the ledger would need to record quote snapshots at order time). Until then, each tick will report the same control finding rather than a liquidity number.
