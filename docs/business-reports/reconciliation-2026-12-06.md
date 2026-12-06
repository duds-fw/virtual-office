# Reconciliation Report — 2026-12-06

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1796519252533)

## Cash
- Cash: IDR 926,880.24
- Starting capital: IDR 1,000,000.00
- Realized PnL: IDR -63,926.09
- Fees paid: IDR 9,193.67
- Check: 1,000,000.00 - 63,926.09 - 9,193.67 = 926,880.24 (matches cash)

## Positions (2 open)
| Symbol | Market | Side | Units | Avg price (IDR) | Price (IDR) | Value (IDR) | Unrealised PnL |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.0217993 | 6,385,572.37 | 6,385,572.37 | 139,200.70 | 0.00 |
| XMRUSD | xmr | buy (long) | 0.0269306 | 5,168,869.67 | 5,168,869.67 | 139,200.70 | 0.00 |

## Market value
- Gross market value: IDR 278,401.40 (sum of position values)
- Net market value: IDR 0.00 (long 139,200.70 - short 139,200.70)
- Committed notional: IDR 278,401.40 (matches gross)
- Leverage: 0.3004 (= gross / NAV)

## Net asset value
- NAV: IDR 926,880.24
- Equals cash because net market value is 0.00
- Drawdown: 7.31% (= (1,000,000.00 - 926,880.24) / 1,000,000.00)

## Fees paid
- Fees paid: IDR 9,193.67

## Orders vs fills
- Orders: 30, all status `filled`
- Fills: 30
- Every order id appears as a fill's `orderId`; paired units and prices match on the recorded fills.
- Result: every order has a matching fill.

## Reconciliation
All cross-checks reconcile; no disagreements found:
- Sum of position values (278,401.40) = account.gross / committedNotional.
- Cash = capital + realizedPnl - fees (926,880.24).
- NAV = cash + net market value (926,880.24).
- Leverage = gross / NAV (0.3004).
- Drawdown = (capital - NAV) / capital (7.31%).
- openPositions (2) = number of entries in positions array.