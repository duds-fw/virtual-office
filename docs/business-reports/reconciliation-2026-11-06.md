# Reconciliation Report — 2026-11-06

Source: `/home/stocks/state/business-snapshot.json` (snapshot `date` 2026-11-06, currency IDR, `capital.amount` 1,000,000.00). Scope: account, positions, orders and fills. `strategies` are treated as the research record, not account data.

## Cash and capital
`account.cash` = 671,400.57. Rebuilt: 1,000,000.00 base + sell fills 441,206.43 − buy fills 767,388.67 = 673,817.76 post-trade cash; less `feesPaid` 2,417.19 = 671,400.57. Cash agrees to the cent.

## Positions and market value
Four open positions; `account.openPositions` = 4 agrees. Long values (XLE 143,870.37 + XOM 140,587.64 + NVDA 146,540.61 = 430,998.62) less the GLD short 143,870.37 give gross 574,868.99 = `account.gross` 574,868.99 and net 287,128.25 = `account.net` 287,128.25. Each `units × priceIdr` equals its `valueIdr`. Unrealised P&L totals −32,322.33 (−14,067.06 −14,795.89 −3,459.39 + 0). No position is missing a value or quantity.

## NAV, leverage and drawdown
NAV = cash 671,400.57 + net market value 287,128.25 = 958,528.82 = `account.nav` 958,528.82. Gross ÷ NAV = 0.59974 = `account.leverage` 0.59974. `drawdownPct` = 4.15% on the 1,000,000.00 base, i.e. 41,471.18.

## Fees
`feesPaid` = 2,417.19. No fill carries a fee field, so fees cannot be allocated per order; however they are exactly the difference between reconstructed post-trade cash (673,817.76) and recorded cash (671,400.57). `realisedPnl` = −6,731.66 matches the two closed GLD short round trips.

## Order-to-fill matching
10 orders and 10 fills. Every order `status` is `filled`; each fill `orderId` matches an order id. All ten match on symbol, side, units and priceIdr. No order lacks a fill and no fill lacks an order: unmatched count 0. Net GLD short 0.0213050669 reconciles to those trades.

## Numbers that disagree
None. Reconstructed cash equals recorded cash after deducting fees, and gross, net, NAV, leverage and the 4-position count all tie exactly. The only unverified items are fee attribution per trade and any external custodian statement; this file alone cannot confirm those.

## Boundary
Read-only reconciliation: no order, fill, position or movement of cash was created or changed. The office is not a licensed broker; this reconciles the office's own record only.