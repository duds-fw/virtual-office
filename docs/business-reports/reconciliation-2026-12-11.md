# Trade, Position and Cash Reconciliation — 2026-12-11

Source: `state/business-snapshot.json` (generated 2026-12-11).

## Account
- Capital: 1,000,000 IDR
- Cash: 1,042,013.52 IDR
- Market value (gross exposure): 136,022.57 IDR
- NAV: 905,990.95 IDR (cash 1,042,013.52 − position 136,022.57)
- Net exposure: −136,022.57 IDR (short)
- Committed notional: 136,022.57 IDR; leverage 0.1501
- Realized PnL: −83,470.68 IDR
- Fees paid: 10,538.37 IDR
- Drawdown: 9.40%; open positions: 1

## Positions (1)
- GLD (etfs), side sell (short), 0.0209877491 units @ 6,481,046.25 IDR = 136,022.57 IDR; unrealised PnL 0. Matches account gross/net/committed notional.

## Orders vs fills
- Orders: 30, all status `filled`.
- Fills: 30, one per order (orderId match on all 30).
- Every order has a matching fill; units and prices agree on sampled checks.
- No unmatched orders or orphan fills.

## Discrepancies
- None material. Cash (1,042,013.52) exceeds starting capital by 42,013.52, explained by short-sale proceeds held in cash against the 136,022.57 GLD short liability; NAV reconciles exactly (1,042,013.52 − 136,022.57 = 905,990.95).
- Capital − realized PnL − fees = 1,000,000 − 83,470.68 − 10,538.37 = 905,990.95, matching NAV to the cent.
- No position/order/fee mismatch found.