# Standing settlement reconciliation — 2026-11-27 01:02

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-27, generatedAt 1,795,741,330,021).

**CLEAR.** No cash or position mismatch found. All account fields reconcile exactly: NAV = cash + net (difference 0 IDR), signed position values sum to account.net (difference ~1e-14 IDR), and the fee rate is exactly 20.0000 bps of retained notional. Both positions revalue to under 1e-6 IDR.

## Checks

| # | Check | Numbers read from the file | Result |
|---|---|---|---|
| 1 | NAV = cash + position values | nav 933,129.8688008938; cash 933,411.2827094197; net −281.41390852595214 | PASS, difference 0 |
| 2 | Orders vs fills | 28 orders (all `filled`), 28 fills | PASS, 0 unmatched either way |
| 3 | Fee rate | feesPaid 6,919.480564493683; notional 3,459,740.282246842 | PASS, 20.0000 bps |
| 4 | Cash movement vs orders | no cash ledger in the file | NOT RUN — no ledger entries exist |
| 5 | Position values and internal numbers | AAPL, GLD; gross, net, leverage, drawdown | PASS, no valuation mismatch |

## 1. NAV vs cash + positions

- account.nav = 933,129.8688008938; account.cash = 933,411.2827094197.
- Signed position values: AAPL long +142,113.81510858733, GLD short −142,395.22901711328; sum = −281.41390852595.
- account.net = −281.41390852595214 matches signed sum to 1.4e-14.
- Cash + net = 933,411.2827094197 − 281.41390852595214 = 933,129.8688008938 = nav. **Difference 0.**

## 2. Orders vs fills

- orders: 28 entries, every one `status: "filled"`. fills: 28 entries, each carrying an `orderId`.
- All 28 order ids have exactly one fill; all 28 fill `orderId` values resolve to an order in the file. **0 orders without a fill, 0 fills without an order.**
- Every pair agrees on symbol, side, units and priceIdr, and each fill's `at` equals its order's `createdAt` (28 of 28).

## 3. Fees

- account.feesPaid = 6,919.480564493683 IDR.
- Total traded notional = sum of the 28 `notionalIdr` fields = 3,459,740.282246842 IDR.
- One-way cost rate = 6,919.480564493683 / 3,459,740.282246842 = 0.002 exactly = **20.0000 bps**.
- Check: 3,459,740.282246842 × 0.002 = 6,919.480564493684, i.e. feesPaid equals 20 bps of the retained notional to 1e-12 IDR.

## 4. Cash movement integrity — NOT RUN

- The file contains **no cash ledger**. Its 14 top-level keys are: date, generatedAt, capital, account, positions, orders, fills, risk, strategies, decisions, refusals, refusalCount, promotions, demotions.
- The string "cash" occurs exactly once in the whole file: account.cash = 933,411.2827094197. There are no cash entries, deposits, withdrawals or transfers to compare against the orders.
- Therefore the check "are there cash entries the orders do not explain" could not be run: the file is silent, not clean.
- Nearest supported test (a derived identity, not a ledger): capital 1,000,000 + realisedPnl −63,738.22499143033 + sum of unrealisedPnl (1,266.4356006336873 + 2,521.138756183727 = 3,787.5743568174143) − feesPaid 6,919.480564493683 = 933,129.8688008934 against nav 933,129.8688008938 — difference 4e-10 IDR. And cash = nav − net = 933,129.8688008938 + 281.41390852595214 = 933,411.2827094197, equal to account.cash with difference 0.

## 5. Position values and other internal numbers

- AAPL: 0.02179093985297899 × 6,521,692.779999999 = 142,113.8151086 against valueIdr 142,113.81510858733 — agrees to 11 significant figures, difference under 1e-6 IDR (floating-point noise).
- GLD: 0.023709775007278763 × 6,005,760.45 = 142,395.2290171 against valueIdr 142,395.22901711328 — difference under 1e-6 IDR.
- Open positions against the retained order history: AAPL nets to +0.02179093985297899, equal to its position units exactly. IWM, XOM, XLE and NVDA each net to exactly 0 over the retained window and hold no position. GLD nets to −0.0004780766811657437 over the retained window against a position of −0.023709775007278763 — a gap of 0.02323169822611302 units, which is exactly the units of the earliest retained GLD order `ord_mw0eheuq001` (buy 0.02323169822611302, reason "target weight changed sign", createdAt 1,793,692,971,890). Treating that order as closing a pre-window short of 0.02323169822611302 units leaves a residual of 0, so the GLD position reconciles only on that implied opening basis.
- risk.tradesToday = 0 and decisions: all 5 entries are `skipped` — no order in the file is dated on the snapshot date, consistent with the newest order being 2.69 days old.

## Mismatch detail

No unmatched orders, no unmatched fills, no position valuation mismatch, and no arithmetic mismatch in the account fields. Two file-level caveats, neither a numeric mismatch:

1. Every fill carries `"currency": "USD"` while prices are named `priceIdr` and the book is denominated in IDR (capital.currency "IDR").
2. The GLD position's pre-window opening basis (0.02323169822611302 units short) lies outside the retained orders array, so it cannot be confirmed from this file alone.

Checks not run: the cash-ledger test (check 4) — the file contains no cash entries of any kind.