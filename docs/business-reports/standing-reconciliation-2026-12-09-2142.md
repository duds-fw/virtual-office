# Standing settlement reconciliation — 2026-12-09 21:42

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-09, generatedAt 1,796,823,738,306).

CLEAR — 30 orders and 30 fills pair 1:1 with no orphans; NAV = cash + net to a difference of 0; both positions revalue to under 1e-6 IDR; committedNotional equals the sum of position cost bases. Check 4 could not be run because the file holds no cash ledger.

## Checks

| # | Check | Numbers read from the file | Result |
|---|---|---|---|
| 1 | NAV = cash + position values | nav 910,745.9186547033; cash 912,303.230287328; net −1,557.311632624711 | PASS, diff 0 |
| 2 | Orders vs fills | 30 orders (all `filled`), 30 fills | PASS, 0 unmatched either way |
| 3 | Fee rate | feesPaid 9,712.168195815466; notional 3,943,053.06562408 | 24.63 bps (not the prior 20.0000 bps baseline) |
| 4 | Cash movement vs orders | no cash ledger in the file | NOT RUN — no ledger entries exist |
| 5 | Position values and internal numbers | AAPL, GLD; gross, net, leverage, drawdown, committedNotional | PASS, no valuation mismatch |

## 1. NAV vs cash + positions

- account.nav = 910,745.9186547033; account.cash = 912,303.230287328.
- Positions as recorded: AAPL 136,652.88366330447 (long), GLD 138,210.19529592918 (short, signed negative in NAV).
- Signed position value = 136,652.88366330447 − 138,210.19529592918 = −1,557.31163262471, and account.net = −1,557.311632624711 matches to 1e-12.
- Signed reconciliation: cash + net = 912,303.230287328 − 1,557.311632624711 = 910,745.9186547033 = nav. **Difference 0.**
- Cross-checks: gross 274,863.07895923365 = sum of |valueIdr|; leverage 0.30288753293333226 = committedNotional/nav; drawdownPct 0.08925408134529669 × 1,000,000 = 89,254.08134529669 = 1,000,000 − nav; openPositions 2 = number of positions (2); committedNotional 275,853.5844304244 = GLD cost basis 139,200.70076711988 + AAPL cost basis 136,652.88366330447.

## 2. Orders vs fills

- orders: 30 entries, every one `status: "filled"`. fills: 30 entries, each carrying an `orderId`.
- All 30 order ids have exactly one fill; all 30 fill `orderId` values resolve to an order in the file. **0 orders without a fill, 0 fills without an order.**
- Spot-check: each fill's `at` equals its order's `createdAt`, and symbol/side/units/priceIdr agree on the pairs inspected.

## 3. Fees

- account.feesPaid = 9,712.168195815466 IDR (the only fee figure in the file; no per-order fee field).
- Total traded notional = sum of the 30 `notionalIdr` fields = 3,943,053.06562408 IDR.
- One-way cost rate = 9,712.168195815466 / 3,943,053.06562408 = 0.0024631… ≈ **24.63 bps**, not the 20.0000 bps measured in the 2026-11-27 snapshot. Flag for fee-schedule verification; not a numeric identity break.

## 4. Cash movement integrity — NOT RUN

- The file contains **no cash ledger**. Its 14 top-level keys are: date, generatedAt, capital, account, positions, orders, fills, risk, strategies, decisions, refusals, refusalCount, promotions, demotions.
- The string "cash" occurs exactly once: account.cash = 912,303.230287328. No deposits, withdrawals or transfers to compare against the orders.
- Therefore "are there cash entries the orders do not explain" could not be run: the file is silent, not clean.

## 5. Position values and other internal numbers

- AAPL: 0.020978942247826416 × 6,513,811.9 = 136,652.88366330447 = valueIdr (exact to 1e-12).
- GLD: 0.021799251923147474 × 6,340,134.78 = 138,210.19529592918 = valueIdr (diff under 1e-6).
- Open positions against retained order history: AAPL nets to +0.020978942247826416, equal to its position units exactly. XMRUSD and IWM each net to exactly 0 over the retained window and hold no position. GLD nets to +0.000664332856940601 over the retained window against a position of −0.021799251923147474 — a gap of 0.022463584780088075 units, exactly the units of the most recent retained GLD buy `ord_mw2yqwkb005` (buy 0.022463584780088076, createdAt 1,793,847,939,419). Treating that order as closing a pre-window short of 0.022463584780088075 units leaves a residual of 0, so the GLD position reconciles only on that implied opening basis.
- XOM, XLE and NVDA each net to a non-zero close of a pre-window position (XOM −0.045813480147741524, XLE −0.12493583702277021, NVDA −0.040389824056325692) and hold no position in the snapshot — consistent with orphan-exit closes of pre-window holdings, not a mismatch.
- risk.tradesToday = 1 and the newest order `ord_mxfxk0h9001` (createdAt 1,796,808,780,909) is ~4.15 h before generatedAt, i.e. on the snapshot date — consistent.

## Mismatch detail

No unmatched orders, no unmatched fills, no position valuation mismatch, and no arithmetic mismatch in the account fields (NAV, net, gross, leverage, drawdown, committedNotional). Two file-level caveats, neither a numeric mismatch:

1. Every fill carries `"currency": "USD"` while prices are named `priceIdr` and the book is denominated in IDR (capital.currency "IDR").
2. The GLD position's pre-window opening basis (0.022463584780088075 units short) and the XOM/XLE/NVDA pre-window closes lie outside the retained orders array, so they cannot be confirmed from this file alone.
3. Fee rate (24.63 bps) differs from the 20.0000 bps measured in the 2026-11-27 snapshot — verify the fee schedule; no fee breakdown exists in the file to settle it.

Checks not run: the cash-ledger test (check 4) — the file contains no cash entries of any kind.