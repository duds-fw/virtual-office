# Standing settlement reconciliation — 2026-11-27 03:27

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-27, generatedAt 1,795,719,834,922).

CLEAR — 28 orders and 28 fills pair 1:1 with no orphans; the fee rate is exactly 20.0000 bps of 3,459,740.282246842 IDR traded notional; both positions revalue to under 1e-6 IDR; NAV = cash + net to a difference of 0; check 4 could not be run because the file holds no cash ledger; check 1 holds only when the GLD short is signed negative (unsigned reading differs by 284,790.4580342265 IDR).

## Checks

| # | Check | Numbers read from the file | Result |
|---|---|---|---|
| 1 | NAV = cash + position values | nav 933,129.8688008938; cash 933,411.2827094197; net −281.41390852595214 | PASS signed, see detail |
| 2 | Orders vs fills | 28 orders (all status `filled`), 28 fills | PASS, 0 unmatched either way |
| 3 | Fee rate | feesPaid 6,919.480564493683; notional 3,459,740.282246842 | PASS, 20.0000 bps (computed by me) |
| 4 | Cash movement vs orders | no cash ledger in the file | NOT RUN — no ledger entries exist |
| 5 | Position values and internal numbers | AAPL, GLD; gross, net, leverage, drawdown | PASS, no valuation mismatch |

## 1. NAV vs cash + positions

- account.nav = 933,129.8688008938; account.cash = 933,411.2827094197.
- Positions as recorded (both `valueIdr` positive): AAPL 142,113.81510858733, GLD 142,395.22901711328; sum 284,509.04412570061.
- Naive unsigned reading: cash + sum = 1,217,920.3268351203, which is **284,790.4580342265** away from nav.
- That gap is exactly 2 x 142,395.22901711328: the GLD short is recorded as a positive magnitude but must enter NAV with a negative sign. Signed position value = 142,113.81510858733 - 142,395.22901711328 = -281.41390852595, and account.net = -281.41390852595214 matches it to 1.4e-14.
- Signed reconciliation: cash + net = 933,411.2827094197 - 281.41390852595214 = 933,129.8688008938 = nav. **Difference 0.**
- Cross-checks on the same fields: gross 284,509.0441257006 = sum of |valueIdr| (diff 1e-11); leverage 0.30489758568258585 = gross/nav; drawdownPct 0.06687013119910623 x 1,000,000 = 66,870.13119910623 = 1,000,000 - 933,129.8688008938; openPositions 2 = number of positions (2).

## 2. Orders vs fills

- orders: 28 entries, every one `status: "filled"`. fills: 28 entries, each carrying an `orderId`.
- All 28 order ids have exactly one fill; all 28 fill `orderId` values resolve to an order in the file. **0 orders without a fill, 0 fills without an order.**
- Every pair agrees on symbol, side, units and priceIdr, and each fill's `at` equals its order's `createdAt` (28 of 28).
- Order id range: `ord_mwy7m2kv001` .. `ord_mwu2xtwj001`; fill id range: `fil_mwy7m2kv002` .. `fil_mwu2xtwj002`.

## 3. Fees

- account.feesPaid = 6,919.480564493683 IDR (the only fee figure in the file; there is no per-order fee field).
- Total traded notional = sum of the 28 `notionalIdr` fields = 3,459,740.282246842 IDR. **I summed these myself from the file**; no total is recorded.
- One-way cost rate = 6,919.480564493683 / 3,459,740.282246842 = 0.002 exactly = **20.0000 bps**. I computed this rate myself; the file states no fee rate.
- Check: 3,459,740.282246842 x 0.002 = 6,919.480564493684, i.e. feesPaid equals 20 bps of the retained notional to 1e-12 IDR.
- Scope caveat: the orders array is a truncated window — 28 entries, oldest createdAt 1,793,560,499,598 (24.99 days before generatedAt), newest 1,795,487,567,779 (2.69 days before). The rate above is measured against retained notional only.

## 4. Cash movement integrity — NOT RUN

- The file contains **no cash ledger**. Its 14 top-level keys are: date, generatedAt, capital, account, positions, orders, fills, risk, strategies, decisions, refusals, refusalCount, promotions, demotions.
- The string "cash" occurs exactly once in the whole file: account.cash = 933,411.2827094197. There are no cash entries, deposits, withdrawals or transfers to compare against the orders.
- Therefore the check "are there cash entries the orders do not explain" could not be run: the file is silent, not clean.
- Nearest supported test (a derived identity, not a ledger): capital 1,000,000 + realizedPnl -63,738.22499143033 + sum of unrealisedPnl (1,266.4356006336873 + 2,521.138756183727 = 3,787.5743568174143) - feesPaid 6,919.480564493683 = 933,129.8688008934 against nav 933,129.8688008938 — difference 4e-10 IDR. And cash = nav - net = 933,129.8688008938 + 281.41390852595214 = 933,411.2827094197, equal to account.cash with difference 0.

## 5. Position values and other internal numbers

- AAPL: 0.02179093985297899 x 6,521,692.779999999 = 142,113.8151086 against valueIdr 142,113.81510858733 — agrees to 11 significant figures, difference under 1e-6 IDR (floating-point noise).
- GLD: 0.023709775007278763 x 6,005,760.45 = 142,395.2290171 against valueIdr 142,395.22901711328 — difference under 1e-6 IDR.
- Open positions against the retained order history: AAPL nets to +0.02179093985297899, equal to its position units exactly. IWM, XOM, XLE and NVDA each net to exactly 0 over the retained window and hold no position. GLD nets to -0.0004780766811657437 over the retained window against a position of -0.023709775007278763 — a gap of 0.02323169822611302 units, which is exactly the units of the earliest retained GLD order `ord_mw0eheuq001` (buy 0.02323169822611302, reason "target weight changed sign", createdAt 1,793,692,971,890). Treating that order as closing a pre-window short of 0.02323169822611302 units leaves a residual of 0, so the GLD position reconciles only on that implied opening basis.
- risk.tradesToday = 0 and decisions: all 5 entries are `skipped` — no order in the file is dated on the snapshot date, consistent with the newest order being 2.69 days old.

## Mismatch detail

No unmatched orders, no unmatched fills, no position valuation mismatch, and no arithmetic mismatch in the account fields. Two file-level caveats, neither a numeric mismatch:

1. Every fill carries `"currency": "USD"` while prices are named `priceIdr` and the book is denominated in IDR (capital.currency "IDR").
2. The GLD position's pre-window opening basis (0.02323169822611302 units short) lies outside the retained orders array, so it cannot be confirmed from this file alone.

Checks not run: the cash-ledger test (check 4) — the file contains no cash entries of any kind.
