# Reconciliation Report — 2026-11-09

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1794222895187)

## Cash
- Cash (IDR): 803,751.66 (803751.6636221852)
- Starting capital (IDR): 1,000,000.00

## Positions (open market value)
- XOM (equities, buy): 0.04581348 units @ 3,002,247.00 → 137,543.38
- NVDA (equities, buy): 0.04275769 units @ 3,378,184.00 → 144,443.35
- GLD (etfs, sell/short): 0.02130507 units @ 6,742,612.00 → 143,651.80
- Total market value / gross (IDR): 425,638.53 (425638.52843045443)
- Net market value (IDR): 138,334.93 (138334.92901756018)

## NAV
- Net asset value (IDR): 942,086.59 (942086.5926397454)
- Cash + net market value = 942,086.59 (matches NAV)
- Drawdown: 5.79% (0.0579134074)

## Fees
- Fees paid (IDR): 3,275.90 (3275.897250612661)
- Realized PnL (IDR): -23,689.54 (-23689.53655960046)

## Orders vs fills
- Orders: 14, all marked `filled`
- Fills: 14
- Every order has a matching fill with matching orderId: yes (14/14)
- Position aggregates from fills reconcile to current open positions:
  - XOM = 0.04414085 + 0.00167263 = 0.04581348
  - NVDA = 0.04038982 + 0.00236787 = 0.04275769
  - GLD net short = 0.02130507
  - XLE and IWM net to zero (closed)

## Disagreements
- None material. Cash + net market value reconstructs NAV exactly; realized PnL + unrealized PnL + fees reconstruct the 57,913.41 IDR decline from 1,000,000.00 capital. Gross and net market values match the position detail.
- Minor floating-point round-off only (below 1e-7 IDR), not a data discrepancy.
