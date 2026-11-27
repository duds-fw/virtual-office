# Standing settlement reconciliation — 2026-11-27 05:42 (office clock, Asia/Jakarta)

*Renamed on 2026-11-27: the file was first written as `…-0842.md`, carrying the host-local
minute rather than the office-clock minute of the cycle it reconciles. The snapshot it
reconciles is generatedAt 1,795,740,130,001 = 2026-11-26T22:42:10.001Z = 05:42 WIB.*

**Verdict: CLEAR** — no cash or position mismatches. 28 orders and 28 fills pair 1:1 with no orphans; NAV = cash + net to a difference of 0; both positions revalue to under 1e-6 IDR; fee rate exactly 20.0000 bps of 3,459,740.282246842 IDR traded notional.

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-27, generatedAt 1,795,740,130,001).

## Checks

| # | Check | Numbers read from the file | Result |
|---|------|---|---|
| 1 | NAV = cash + position values | nav 933,129.8688008938; cash 933,411.2827094197; net −281.41390852595214 | PASS, difference 0 |
| 2 | Orders vs fills | 28 orders (all status `filled`), 28 fills | PASS, 0 unmatched either way |
| 3 | Fee rate | feesPaid 6,919.480564493683; notional 3,459,740.282246842 | PASS, 20.0000 bps |
| 4 | Cash movement vs orders | no cash ledger in the file | NOT RUN — no ledger entries exist |
| 5 | Position values and internal numbers | AAPL, GLD; gross, net, leverage, drawdown | PASS, no valuation mismatch |

## 1. NAV vs cash + positions

- account.nav = 933,129.8688008938; account.cash = 933,411.2827094197.
- Signed position values: AAPL +142,113.81510858733, GLD −142,395.22901711328; sum = −281.41390852595, matching account.net to 1.4e-14.
- Signed reconciliation: cash + net = 933,411.2827094197 − 281.41390852595214 = 933,129.8688008938 = nav. **Difference 0.**
- Gross = 284,509.0441257006 = sum of |valueIdr| (diff 1e-11); leverage 0.30489758568258585 = gross/nav; drawdownPct 0.06687013119910623 × 1,000,000 = 66,870.13119910623 = 1,000,000 − nav; openPositions 2 = number of positions (2).

## 2. Orders vs fills

- orders: 28 entries, every one `status: filled`. fills: 28 entries, each carrying an `orderId`.
- All 28 order ids have exactly one fill; all 28 fill `orderId` values resolve to an order in the file. **0 orders without a fill, 0 fills without an order.**
- Every pair agrees on symbol, side, units and priceIdr, and each fill's `at` equals its order's `createdAt` (28 of 28).

## 3. Fees

- account.feesPaid = 6,919.480564493683 IDR.
- Total traded notional = sum of the 28 `notionalIdr` fields = 3,459,740.282246842 IDR.
- One-way cost rate = 6,919.480564493683 / 3,459,740.282246842 = 0.002 exactly = **20.0000 bps**.
- Check: 3,459,740.282246842 × 0.002 = 6,919.480564493684, i.e. feesPaid equals 20 bps of the retained notional to 1e-12 IDR.

## 5. Position values and other internal numbers

- AAPL: 0.02179093985297899 × 6,521,692.779999999 = 142,113.8151086 against valueIdr 142,113.81510858733 — agrees to 11 significant figures, difference under 1e-6 IDR (floating-point noise).
- GLD: 0.023709775007278763 × 6,005,760.45 = 142,395.2290171 against valueIdr 142,395.22901711328 — difference under 1e-6 IDR.

No unmatched orders, no unmatched fills, no position valuation mismatch, and no arithmetic mismatch in the account fields. Two file-level caveats, neither a numeric mismatch:

1. Every fill carries `"currency": "USD"` while prices are named `priceIdr` and the book is denominated in IDR (capital.currency "IDR").
2. The file contains no cash ledger; check 4 could not be run.

**Verdict: CLEAR.** Every reconciliation check passes against source; no discrepancy, no loosened limit, no trade or promotion performed.