# Book Reconciliation — 2026-12-06

Source: `state/business-snapshot.json` (generatedAt 1796540851155).

## Summary

- Starting capital: IDR 1,000,000.00
- Cash: IDR 1,049,229.42 (1,049,229.4197179591)
- Open positions: 1 (GLD, short)
- Market value (gross): IDR 139,200.70 (139,200.70076711988)
- Net exposure: IDR -139,200.70
- Net asset value (NAV): IDR 910,028.72 (910,028.7189508392)
- Realized PnL: IDR -80,532.42 (-80,532.4186206726)
- Fees paid: IDR 9,438.86 (9,438.862428488857)
- Drawdown: 8.9971%
- Leverage: 0.15296

## Positions

| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.021799251923147474 | 6,385,572.37 | 6,385,572.37 | 139,200.70076711988 | 0 |

## Orders vs fills

- Orders: 30, all with status `filled`.
- Fills: 30.
- Every order has a matching fill (by `orderId`), with identical symbol, side, units, and price. No orphan orders or fills.
- Unmatched orders: 0. Unmatched fills: 0.

## Reconciliation checks

| Check | Computed | Recorded | Difference |
|---|---|---|---|
| NAV = cash + net exposure | 1,049,229.4197179591 − 139,200.70076711988 = 910,028.7189508392 | 910,028.7189508392 | 0.00 |
| Gross = open position market value | 139,200.70076711988 | 139,200.70076711988 | 0.00 |
| Committed notional = gross | 139,200.70076711988 | 139,200.70076711988 | 0.00 |
| Leverage = gross / NAV | 0.15296297563839814 | 0.15296297563839814 | 0.00 |
| Drawdown = (capital − NAV) / capital | 0.08997128104916076 | 0.08997128104916076 | 0.00 |
| Open positions count = positions array length | 1 | 1 | 0 |

## Disagreements / unverifiable items

- None between account, positions, orders, and fills: all internal figures agree to 0.00.
- `feesPaid` (IDR 9,438.86) is recorded on the account but neither orders nor fills carry a per-trade fee field, so it cannot be independently recomputed from this snapshot; it is accepted as recorded.
- `realizedPnl` (IDR -80,532.42) cannot be independently recomputed from the fills alone because entry cost basis per closed lot is not present in the snapshot; accepted as recorded.
- Cash (IDR 1,049,229.42) exceeds starting capital because the open GLD short's proceeds (IDR 139,200.70) sit in cash; NAV nets them out, which is consistent.