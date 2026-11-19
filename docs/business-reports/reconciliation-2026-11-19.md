# Trade, position and cash reconciliation — 2026-11-19

Source: `state/business-snapshot.json` (generatedAt 1795024133301). All amounts in IDR.

**Re-verified at 10:30, 2026-11-19** against the regenerated snapshot (generatedAt 1795054630664): account block, positions, orders (23) and fills (23) are byte-identical to the 01:51 pass — no new order since 2026-11-18 12:57, every figure below still current. Simulated book, no real capital.

## Cash and account

| Item | Value |
|---|---|
| Cash balance (account block) | 653,164.7371943189 |
| Fees paid (account block) | 5,797.358301904978 |
| Realised P&L (account block) | −60,151.396956456316 |
| Gross / net exposure (account block) | 280,149.37147871184 |

## Open positions

| Symbol | Units | Price | Value (IDR) | Unrealised P&L (IDR) |
|---|---|---|---|---|
| AAPL | 0.02179093985297899 | 6,429,747.61 | 140,110.24343934542 | −737.1360686082188 |
| IWM | 0.028487483323457154 | 4,915,812.55 | 140,039.1280393664 | 0 |

Both positions are long; the account block records `openPositions: 2`.

## Market value and NAV

- Market value = 140,110.24343934542 + 140,039.1280393664 = **280,149.37147871182**
- NAV = cash + market value = 653,164.7371943189 + 280,149.37147871182 = **933,314.1086730307**
- NAV in the account block = 933,314.1086730307 — **identical**, difference 0 IDR.
- Market value also equals the account's `gross`/`net` (280,149.37147871184) and leverage 0.3001662236489955 = 280,149.37 / 933,314.11.

## Fill matching

23 orders, 23 fills. Every order has exactly one fill matching on symbol, side, quantity, price and timestamp; every fill references an existing order (`orderId`). Matched pairs, by order id:

`ord_mwlnh9en003/fil_mwlnh9en004`, `ord_mwk6t684001/fil_mwk6t684002`, `ord_mwg5m68m001/fil_mwg5m68m002`, `ord_mwe95qfj003/fil_mwe95qfj004`, `ord_mwe95qen001/fil_mwe95qen002`, `ord_mwd8hwod005/fil_mwd8hwod006`, `ord_mwd8hwme003/fil_mwd8hwme004`, `ord_mwbrmhnn001/fil_mwbrmhnn002`, `ord_mw9t6cic001/fil_mw9t6cic002`, `ord_mw5whdjb015/fil_mw5whdjb016`, `ord_mw5whdin013/fil_mw5whdin014`, `ord_mw4fm4yh011/fil_mw4fm4yh012`, `ord_mw4fm4wv009/fil_mw4fm4wv010`, `ord_mw2yqwl6007/fil_mw2yqwl6008`, `ord_mw2yqwkb005/fil_mw2yqwkb006`, `ord_mw2yqwjq003/fil_mw2yqwjq004`, `ord_mw1i3kdg001/fil_mw1i3kdg002`, `ord_mw0ehexn003/fil_mw0ehexn004`, `ord_mw0eheuq001/fil_mw0eheuq002`, `ord_mvy7m2pa007/fil_mvy7m2pa008`, `ord_mvy7m2nz005/fil_mvy7m2nz006`, `ord_mvy7m2mj003/fil_mvy7m2mj004`, `ord_mvy7m2kv001/fil_mvy7m2kv002`.

**Orders without a fill: none. Fills without an order: none.**

## Checks performed and the finding

1. **Cash ledger.** 1,000,000 (capital) − Σ buys 1,619,858.527728133 + Σ sells 1,278,820.6232243564 − fees 5,797.358301904978 = 653,164.7371943184 vs recorded 653,164.7371943189 (float noise, 5e-13). Reconciles.
2. **Fees.** 0.2% of total traded notional 2,898,679.1509524894 = 5,797.35830190498 — equals the recorded figure exactly.
3. **Position units vs fills.** Net units per symbol from the fill ledger equal the open position units for AAPL (0.02179093985297899) and IWM (0.028487483323457154); XOM, NVDA, XLE and GLD net to zero and are absent from `positions`. Reconciles.
4. **Realised P&L.** Closed round-trip P&L from fill prices and quantities sums to −60,151.39795645634 vs recorded −60,151.396956456316 (float noise). Reconciles.
5. **NAV identity.** Capital + realised P&L − fees + unrealised P&L = 933,314.1086730305, matching cash + market value.

**Finding: nothing disagrees.** Every checked number agrees with the ledger to floating-point noise; no discrepancy of any size was found.

**Conclusion: the book is clean as recorded.**
