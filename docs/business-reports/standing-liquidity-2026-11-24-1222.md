# Standing Liquidity Patrol — 2026-11-24 12:22

## Outcome

No spread or liquidity change was measurable this interval. This is a **control finding**, not a clean bill of health: the two source files carry no market-depth data, so the patrol cannot measure what it is chartered to watch. No numeric spread, bid, ask, depth or volume is reported because none exists in the inputs, and no proxy (for example, price returns) has been substituted.

## What was checked

- **Instrument universe** (`/home/stocks/state/business-market.json`, generatedAt 1795494129714): 29 instruments enumerated, 27 marked `tradable: true` with empty `reasons`. Coverage spans equities, ETFs, indices, FX, crypto and futures.
- **Data-integrity verdicts**: two exclusions, both `tradable: false`. **CL** — 114 bars, 51 missing sessions, reason "30.9% of expected sessions missing". **GC** — 0 bars, reason "no cached series". No other instrument carries an exclusion reason.
- **Orders and fills** (`/home/stocks/state/business-snapshot.json`, generatedAt 1795494129736): every ledger order is `type: "market"` and each fill carries a single `priceIdr`. No quote pairs, no resting liquidity, no executed-versus-quoted comparison is recorded. Account state (NAV, cash, gross, open positions) was read for context only; amounts are simulated IDR.

## Finding

Neither source contains spread, bid, ask, depth or volume fields. Market data provides per-bar last price and returns (ret1d/ret5d/ret20d, maxMovePct) plus integrity metadata; the ledger provides market order types and one realized price per fill. A bid-ask spread is the difference of two simultaneous quotes, and liquidity depth is a quantity resting at those quotes — neither can be derived from a single price per fill or from a close-price series. Consequently this patrol cannot detect a widening spread, thinning book, or deterioration in executable liquidity, and no change can be reported as measured or not measured.

The exclusions above are integrity/continuity verdicts, not liquidity evidence: they describe missing or absent price history, not the state of an order book, and are recorded here only as the current universe status.

## Open question / escalation

To make this patrol meaningful, a source must supply quoted bid/ask and size (or effective spread at fill time). Until such a feed is available, standing liquidity patrols will continue to return this control finding rather than a spread measurement. No trade is named in this report.
