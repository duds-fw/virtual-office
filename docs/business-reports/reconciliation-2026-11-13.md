# Reconciliation — 2026-11-13 (Virtual Stockbroker Company, simulated trading research)

Source: `state/business-snapshot.json` (generatedAt 1794529739304). All figures IDR.

## Account (from file)
- Capital: 1,000,000 | NAV: 938,406.0467 | Cash: 803,950.4101 | Fees paid: 4,407.1988
- Realized PnL: −36,895.6328 | Unrealized PnL (sum of 3 positions): −20,291.1216
- Drawdown: 6.1594% | Open positions: 3 (NVDA long 0.0427577u; AAPL long 0.0217909u; GLD short 0.0213051u)

## Market value and NAV
- Longs: NVDA 135,009.2351 + AAPL 140,847.3795 = 275,856.6146
- Short (GLD at market): 141,400.9780
- Net market value: 275,856.6146 − 141,400.9780 = 134,455.6366 (= account `net` ✓)
- NAV check: cash 803,950.4101 + net 134,455.6366 = 938,406.0467 = account NAV ✓ (exact)
- PnL walk: 1,000,000 − 36,895.6328 − 20,291.1216 − 4,407.1988 = 938,406.0467 = NAV ✓

## FINDING — `gross` double-counts the short leg
- `gross` = 417,257.5926 = 135,009.2351 + 141,400.9780 + 140,847.3795: it adds the GLD
  short value as positive exposure.
- cash + gross = 1,221,208.0027 ≠ NAV 938,406.0467; the difference is 282,801.9560,
  exactly 2 × GLD short value 141,400.9780. A consumer reading cash + gross as NAV
  overstates it by 30.1%. NAV (cash + longs − shorts) and the PnL walk are internally
  consistent; `gross` is a gross-exposure figure, not an NAV input.

## Orders vs fills — reconciled
- 18 orders, 18 fills; every order has exactly one matching fill by `orderId`, no
  orphan fills. All orders status `filled`.
- Per fill: units, side and `priceIdr` match the order exactly; `notionalIdr` on every
  order equals fill units × fill price (max deviation < 0.5 IDR).

## Positions vs orders — reconciled
- AAPL: bought 0.0445948 − sold 0.0228038 = 0.0217909 = position units ✓
- GLD: sold 0.0670003 − bought 0.0456953 = 0.0213051 = short position units ✓
- NVDA: bought 0.0427577, sold 0 = position units ✓
- IWM, XLE, XOM: buys equal sells (round trips), no residual position — correctly absent
  from `positions`. No position exists without order flow and none is missing.

## Fees
- `feesPaid` is aggregate only: 4,407.1988. Neither orders nor fills carry a per-fill
  fee field, so the fee total cannot be traced to individual trades from this file.

## Data-quality notes (facts, not adjusted)
- AAPL sell ord_mwd8hwme003 and AAPL buy ord_mwd8hwod005 both priced 6,463,575.25 —
  a sell and the later buy at the identical price (as recorded).
- Fill `currency` is "USD" while all monetary fields are `*Idr`; no conversion rate
  or fee schedule is present in the file.
- Fields not present in the file: per-fill fee, `filledUnits` (implied = order units
  via the 1:1 fill match).

Simulated-trading research office; not a licensed broker.
