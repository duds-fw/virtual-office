# Reconciliation — 2026-11-05

- Capital: 1,000,000.00 IDR
- Cash: 687,768.32 IDR
- Market value (gross): 587,994.47 IDR (net exposure 295,253.59 IDR)
- NAV: 983,021.91 IDR
- Fees paid: 1,810.19 IDR
- Realized PnL: -2,374.02 IDR
- Open positions: 4

## Positions
| Symbol | Side | Units | Price IDR | Value IDR | Unrealised PnL |
|---|---|---|---|---|---|
| XLE | buy | 0.118043 | 1,209,375.16 | 142,758.32 | -7,241.68 |
| XOM | buy | 0.045813 | 3,218,592.02 | 147,454.90 | -7,928.62 |
| NVDA | buy | 0.040390 | 3,748,736.53 | 151,410.81 | 1,410.81 |
| GLD | sell | 0.022464 | 6,515,898.62 | 146,370.44 | 965.61 |

## Orders vs fills (7/7 filled)
All 7 orders have one matching fill by orderId, symbol, side, units and price; no unmatched fills or unfilled orders.

## Reconciliation checks
- Cash + net exposure = 983,021.91 (matches NAV)
- Sum position values = 587,994.47 (matches gross)
- Long - short = 295,253.59 (matches net)
- Capital + realized PnL + unrealised PnL - fees = 983,021.91 (matches NAV)

## Flags
- No monetary disagreement found between accounting and position values.
- Risk `tradesToday` = 0 conflicts with 7 filled orders; no IDR impact, but accounting hygiene issue.
- Fees are aggregate only (`feesPaid` 1,810.19); no per-fill fee breakdown available.
