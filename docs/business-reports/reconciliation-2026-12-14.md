# Trade, Position and Cash Reconciliation — 2026-12-14

Source: `/home/stocks/state/business-snapshot.json` (generated 1797208948797). Currency IDR. Capital 1,000,000 IDR.

## Account summary

| Item | Value (IDR) |
|---|---:|
| NAV | 908,844.51 |
| Cash | 1,047,469.32 |
| Gross market value (sum of position values) | 684,050.38 |
| Net exposure (signed) | -138,624.81 |
| Committed notional | 688,787.13 |
| Realised PnL | -83,470.68 |
| Unrealised PnL (sum of positions) | 3,959.09 |
| Fees paid | 11,643.90 |
| Drawdown | 9.12% |
| Open positions | 5 |
| Leverage (committed notional / NAV) | 0.7579 |

## Positions

| Symbol | Market | Side | Units | Avg price | Mark | Value (IDR) | Unrealised PnL |
|---|---|---|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.021998 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 |
| IWM | etfs | buy | 0.028162 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 |
| MXNUSD | fx | sell | 148.050649 | 923.27 | 923.72 | 136,758.05 | -66.93 |
| CAT | equities | sell | 0.014025 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 |
| EEM | etfs | buy | 0.129405 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 |

Sum of position values = 684,050.38 IDR, which equals `account.gross` exactly. Signed net exposure (buys minus sells) = -138,624.81 IDR, which equals `account.net`.

## Order / fill matching

Orders: 30. Fills: 30. Every order has `status: "filled"` and a fill with a matching `orderId`, identical symbol, side, units and price. No orphan orders and no fills without an order. Count matches exactly.

## Reconciliation checks

1. `cash + net exposure = NAV`: 1,047,469.32 + (-138,624.81) = 908,844.51. **Holds exactly** (0.00 difference).

2. `cash + gross market value = NAV`: 1,047,469.32 + 684,050.38 = 1,731,519.70 vs NAV 908,844.51. **Does not hold** — overstated by **822,675.19 IDR**. Gross (long+short absolute) is not a cash-equivalent; NAV uses signed net exposure. This is expected given short positions, but it means a "cash + positions" check must use net, not gross.

3. `capital + realised PnL + unrealised PnL - fees = NAV`: 1,000,000 + (-83,470.68) + 3,959.09 - 11,643.90 = 908,844.51. **Holds** (within rounding, 0.00).

4. `capital - realised PnL + unrealised PnL - fees = NAV` (as written in the task): 1,000,000 - (-83,470.68) + 3,959.09 - 11,643.90 = 1,075,785.87 vs NAV 908,844.51. **Does not hold** — overstated by **166,941.36 IDR**. The sign on realised PnL is wrong: realised PnL is a loss, so it must be added, not subtracted. The correct reconstruction is formula 3.

5. Committed notional (688,787.13) vs gross market value (684,050.38): differ by **4,736.76 IDR**. Committed notional is the larger. No fee or cost field explains the gap in the snapshot; not independently reconcilable from the provided data.

6. Drawdown: (1,000,000 - 908,844.51) / 1,000,000 = 9.1155%, matching `drawdownPct` 9.1155%. Holds. Leverage 688,787.13 / 908,844.51 = 0.7579 matches. Open positions 5 matches positions count. Fees paid (11,643.90) cannot be independently verified from orders/fills because neither carries a fee field.

## Findings

- The only formula that fails due to a sign error is `capital - realised PnL + ...` (finding 4): realised PnL must be added. Discrepancy 166,941.36 IDR.
- `cash + positions` only reconciles when positions are taken at net exposure, not gross market value (finding 2): 822,675.19 IDR gap if gross is used.
- Committed notional exceeds gross market value by 4,736.76 IDR with no explained cause in the snapshot (finding 5).
- Order/fill book is internally consistent: 30 orders, 30 fills, all matched.
- NAV, cash, net exposure, realised/unrealised PnL and fees are internally consistent under the correct formula.
Report date: 2026-12-14.
", path">
/home/stocks/virtual-office/docs/business-reports/reconciliation-2026-12-14.md