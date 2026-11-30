# Reconciliation Report — 2026-11-30

**Capital:** 1,000,000 IDR. **NAV:** 940,758.48 IDR. **Cash:** 941,040.46 IDR.
**Drawdown:** 5.92% of capital.

## Positions and market value

Two open positions (matches `openPositions = 2`):

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---|---|---|---|
| AAPL | equities | buy (long) | 0.0217909399 | 6,534,849.24 | 142,400.51 | 1,553.13 |
| GLD | etfs | sell (short) | 0.0237097750 | 6,017,876.10 | 142,682.49 | 2,233.88 |

Gross market value: 285,082.99 IDR. Net exposure: -281.98 IDR (short GLD exceeds long AAPL by that amount). NAV reconciles exactly: cash 941,040.46 + net exposure -281.98 = 940,758.48. No cash/market-value discrepancy.

## Fees and realised PnL

Fees paid to date: 7,495.77 IDR. Realised PnL: -55,532.76 IDR. Leverage: 0.303x (within 2.0x limit). Gross exposure 30.3% of NAV (within 100% limit).

## Order / fill reconciliation

30 orders recorded, all with status `filled`. 30 fills recorded. Every order has a matching fill by `orderId`; units, side, symbol and price agree exactly on all 30 pairs (0 units mismatch, 0 price mismatch). No orphan fills (all fill `orderId`s resolve to an order). No pending or rejected orders.

Order notional volume across the 30 fills: 3,747,884.54 IDR (gross turnover; fees are charged on execution and aggregated separately in `feesPaid`, with no per-order fee field in the snapshot). Account `net` of -281.98 IDR equals the sum of position market values (long minus short), confirming no unexplained residual between cash, positions and NAV.

**Result: no mismatch.** Order count = fill count = 30, and all 30 order/fill pairs reconcile to the cent. No residual amount to explain.
