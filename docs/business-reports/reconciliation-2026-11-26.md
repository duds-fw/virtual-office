# Reconciliation Report — 2026-11-26

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795651929907). Currency IDR unless noted.

## Capital & account

- Starting capital: 1,000,000.0000000000
- NAV: 933,396.1854083331
- Cash: 933,411.2827094197
- Gross exposure: 281,307.4552336553
- Net exposure: -15.097301086614607
- Leverage: 0.30138054947223897
- Realized PnL: -63,738.22499143033
- Fees paid: 6,919.480564493683
- Drawdown: 6.660381459166692%
- Open positions: 2

## Positions / market value

| Symbol | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 6,454,342.03 | 140,646.17896628432 | -201.20054166931698 |
| GLD | sell | 0.023709775007278763 | 5,932,628.05 | 140,661.27626737094 | 4,255.091505926049 |

Sum of position values = 281,307.45523365526 (recorded gross 281,307.4552336553; residual 4e-14).

## Reconciliation checks

- NAV = cash + net exposure: 933,411.2827094197 + (-15.097301086614607) = 933,396.1854083331 — matches.
- Gross = sum of absolute position values — matches (residual < 1e-10).
- Leverage = gross / NAV = 0.30138054947223897 — matches.
- Drawdown = (1,000,000 - NAV) / 1,000,000 = 0.06660381459166692 — matches.
- Cash = 1,000,000 + realized PnL - fees paid + open short proceeds - open long cost
  = 1,000,000 - 63,738.22499143033 - 6,919.480564493683 + 144,916.36777329697 - 140,847.37950795362
  = 933,411.2827094194 — matches recorded cash (residual 3e-13).
- Open positions count (2) matches positions array length (2).

## Orders vs fills

- Orders: 28, all status "filled".
- Fills: 28.
- Every order has exactly one fill with matching orderId, symbol, side, units and priceIdr. No unmatched orders; no orphan fills.

## Discrepancies

None material. Only sub-1e-10 floating-point residuals between summed position values and gross, and between recomputed and recorded cash. Fees paid (6,919.480564493683) cannot be independently recomputed from this snapshot — no per-trade fee field is recorded; reported as recorded.

/home/stocks/virtual-office/docs/business-reports/reconciliation-2026-11-26.md