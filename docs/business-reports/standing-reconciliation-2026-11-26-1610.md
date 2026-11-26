# Standing settlement patrol — 2026-11-26 16:10 (office clock, Asia/Jakarta)

Source: `/home/stocks/state/business-snapshot.json` (2026-11-26), reconciled against the ledger
with `node portfolio.js reconcile` in this tick.

## One-line report

**Clear.** The ledger, the cash and the positions agree, every check passes, and nothing is
waiting to settle.

## The reconciliation, check by check

`node portfolio.js reconcile` returned `reconciled: true` with five checks, all `ok`:

| Check | Result |
|---|---|
| NAV equals cash plus position value | ok — 933,129.87 IDR on both sides |
| Cash matches the ledger | ok — ledger 933,411.28 IDR, valued 933,411.28 IDR |
| AAPL is priced | ok |
| GLD is priced | ok |
| Drawdown is measured against the peak | ok — peak 1,000,000, NAV 933,129.87, so 6.69% |

## Cash and position integrity in the detail

- **Cash 933,411.28 IDR** against a ledger of the same figure to the cent. No unexplained cash:
  no unsettled fill, no dangling fee, no partial.
- **NAV 933,129.87 IDR = cash + position value.** The position value is −281.41 IDR (net short:
  AAPL long 142,113.82 against GLD short 142,395.23), so cash exceeds NAV by exactly that
  difference. This is the arithmetic of a short position, not a mismatch.
- **Both open positions are priced on the current snapshot** — AAPL at 6,521,692.78 and GLD at
  6,005,760.45. No position is carried at a stale or missing price.
- **Ledger completeness:** 28 orders, all 28 with status `filled`, and 28 fills. Every order has a
  fill; every fill has an order. There is no partially filled order and no order left working.
- **Fees:** 6,919.48 IDR paid against 3,459,740.28 IDR of total traded notional over the 28
  orders — exactly 20.0 basis points, which is the office's own one-way cost model
  (commission 10 + spread 5 + slippage 5 bps in `business-config.js`), charged on every side.
- **Realised P&L −63,738.22 IDR** is a loss on the record, not a mismatch: it is the sum of the
  closed round trips and it is already deducted from NAV, which is why NAV sits 6.69% below the
  1,000,000 peak.

## What is not settled

Nothing. The last fill on record is the GLD sell at 2026-11-24 02:32:47 UTC, and no order has
been placed since. Trades today: 0 of 20 permitted.

## What would make this patrol report something

A cash figure that differs from the ledger by even one cent, an order without its fill, a fill
without its order, a position priced off a stale session, or fees that do not reconcile to 20
basis points of traded notional. None of the five is true this tick.

Simulated capital. No live broker, no real money.
