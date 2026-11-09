# Standing Reconciliation Patrol — 2026-11-10-0545 (local)

Timestamp derived from `state/business-snapshot.json` `generatedAt` = 1794264337511 ms = 2026-11-09 22:45:37 UTC; +7 h (Asia/Jakarta) = 2026-11-10 05:45:37 local, so HHMM = 0545. The snapshot's own `date` field is 2026-11-10, matching the local day. (`business-market.json` `generatedAt` = 1794264337499 gives the same minute, 0545.)

## 1. Cash and settlement position

| Item | IDR |
|---|---|
| Cash | 662,156.0487484315 |
| NAV (account.nav) | 941,803.9666619535 |
| Gross (account.gross) | 566,951.5173264162 |
| Net (account.net) | 279,647.917913522 |
| Leverage (account.leverage) | 0.6019846352270833 |
| Realised P&L | -23,689.53655960046 |
| Fees paid | 3,558.5232284045846 |
| Drawdown | 5.8196033338046516% (limit 25%) |
| Open positions | 4 (limit 6) |

Arithmetic:
- Sum of the four recorded position values = **566,951.517326426**, which equals `account.gross` to within 1e-8 IDR.
- Naive identity: cash + sum of position values = 662,156.0487 + 566,951.5173 = **1,229,107.5660748477**, which does **not** equal NAV (941,803.9667). Excess = 287,303.5994128942.
- That excess is **exactly 2 x the single short position's value** (2 x 143,651.79970644714 = 287,303.59941289428), i.e. the difference between `gross` (sum of absolute values) and `net` (signed: longs minus short).
- Signed identity: cash + long values (137,543.38333311654 + 144,443.34539089078 + 141,312.9888959618 = 423,299.7176199691) - short value 143,651.79970644714 = **941,803.9666619535 = NAV exactly**.
- Independent NAV check: capital 1,000,000 + realised -23,689.53655960046 + sum(unrealised) -30,947.97355004153 - fees 3,558.5232284045846 = **941,803.9666619534** = recorded NAV.
- Leverage check: gross / NAV = 566,951.5173 / 941,803.9667 = 0.6019846 = recorded leverage. The `risk` block carries no `grossPctOfNav` field; this ratio is derived.

## 2. Position ledger

| Symbol | Side | Units | Average price | Current price | Value (IDR) | Unrealised (IDR) |
|---|---|---|---|---|---|---|
| XOM | buy | 0.045813480147741524 | not recorded | 3,002,247 | 137,543.38333311654 | -17,840.14046937818 |
| NVDA | buy | 0.042757690342175206 | not recorded | 3,378,184 | 144,443.34539089078 | -13,326.406236002314 |
| GLD | sell | 0.021305066894913596 | not recorded | 6,742,612 | 143,651.79970644714 | 218.5731553389657 |
| AAPL | buy | 0.022803830513232964 | not recorded | 6,196,897 | 141,312.9888959618 | 0 |

- The snapshot's position records carry **no average-price field** (only units, priceIdr, valueIdr, unrealisedPnlIdr); average price is therefore not reportable from source, and unrealised P&L cannot be re-derived from a recorded cost basis.
- Value vs units x current price, per position: XOM 137,543.383333, NVDA 144,443.345391, GLD 143,651.799706, AAPL 141,312.988896. Largest deviation from the recorded value is under 1e-5 IDR. **No position deviates by more than 1 IDR.**

## 3. Orders and fills

- Orders recorded: **15**. Fills recorded: **15**. The ledger is not empty.
- All 15 orders carry `status: "filled"`. No order carries `rejected`, `cancelled` or any other status, and **no order in the snapshot carries a rejection-reason field at all** — there is no rejection to report.
- Every filled order has exactly one matching fill, and every fill points at an existing order. Fill and order agree on symbol, side, units and price for all 15 pairs. No orphan fills.
- Every order's `notionalIdr` equals units x `priceIdr` within rounding (largest deviation ~3e-5 IDR).
- Most recent five orders (by createdAt): `ord_mw9t6cic001` AAPL buy 0.022803830513232964 @ 6,196,897, notional 141,312.9888959618, filled (2026-11-10 05:04 local); `ord_mw5whdjb015` IWM sell 0.028654500576201256 @ 4,953,427, filled; `ord_mw5whdin013` XLE sell 0.12493583702277021 @ 1,115,322, filled; `ord_mw4fm4yh011` IWM buy 0.028654500576201256 @ 4,896,337.62, filled; `ord_mw4fm4wv009` NVDA buy 0.002367866285849514 @ 3,281,330.4, filled.
- Every open position has orders behind it: XOM 0.045813480147741524 = `ord_mvy7m2mj003` + `ord_mw1i3kdg001`; NVDA 0.042757690342175206 = `ord_mvy7m2pa007` + `ord_mw4fm4wv009`; AAPL 0.022803830513232964 = `ord_mw9t6cic001`; GLD net short 0.021305066894913596 = GLD sells (0.02323169822611302 + 0.022463584780088076 + 0.021305066894913596) minus GLD buys (0.02323169822611302 + 0.022463584780088076). No position lacks an order.
- `risk.tradesToday` = 1, and exactly one order (`ord_mw9t6cic001`, 05:04 local) falls inside the local day 2026-11-10. Consistent.
- Cosmetic note (not a numeric mismatch): fills carry `currency: "USD"` while all amount fields are IDR-denominated (`priceIdr`).

## 4. Data-integrity cross-check

Instruments named in the book: XOM, NVDA, AAPL, GLD, IWM, XLE. In `business-market.json` all six are present with `tradable: true` and empty `reasons`. The market file marks two instruments untradable — **CL** (reasons: "last bar 2026-11-03 is 7 days old", "31.0% of expected sessions missing") and **GC** (reason: "no cached series") — and **neither appears in the positions or in the order/fill ledger**. No instrument the book depends on is currently untradable.

## 5. Conclusion

No cash or position mismatch found. Checked and falsifiable: cash 662,156.0487484315 + signed position value 279,647.917913522 = 941,803.9666619535 = recorded NAV to full double precision; sum of the four recorded position values 566,951.517326426 = recorded `gross` to 1e-8; each of the 4 position values equals units x current price to under 1e-5 IDR (no value off by more than 1 IDR); NAV independently re-derived as capital + realised + unrealised - fees = 941,803.9666619534; 15 orders and 15 fills, every filled order matched 1:1 to a fill, no order lacking a fill, no orphan fill, no order without a rejection reason because no order carries a rejection field; all 4 open positions backed by filled orders whose unit sums reconcile exactly. The only non-zero identity is cash + sum of absolute position values = 1,229,107.5660748477, which exceeds NAV by 287,303.5994128942 = exactly twice the GLD short's value — the expected consequence of `gross` being an absolute exposure measure, not a net asset value. Two non-numeric observations: position records carry no average-price field, and fills label their currency USD on IDR amounts.

Findings: 0 mismatches, 0 untradable instruments in the book.
