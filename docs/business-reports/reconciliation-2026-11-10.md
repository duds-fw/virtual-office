# Trade, position and cash reconciliation — 2026-11-10

Source: `state/business-snapshot.json` (date 2026-11-10, generatedAt 1794276337304).
Capital: 1,000,000 IDR. All figures IDR unless stated.

## Account

| Field | Value |
|---|---|
| Cash | 662,156.0487484315 |
| Total market value (sum of position values) | 566,231.0816966646 (recorded gross) |
| Net asset value | 941,448.6129541076 |
| Net exposure (recorded) | 279,292.56420567614 |
| Leverage (recorded) | 0.6014466152538337 |
| Realised PnL | -23,689.53655960046 |
| Unrealised PnL (sum of positions) | -31,303.327257887414 |
| Fees paid | 3,558.5232284045846 |
| Drawdown | 0.05855138704589242 |
| Open positions | 4 (recorded) / 4 (listed) |

## Positions

| Symbol | Side | Quantity | Price | Market value |
|---|---|---|---|---|
| XOM | buy | 0.045813480147741524 | 2,998,431.99 | 137,368.60444821813 |
| NVDA | buy | 0.042757690342175206 | 3,373,891.28 | 144,259.79859840515 |
| GLD | sell | 0.021305066894913596 | 6,734,044.04 | 143,469.2587454942 |
| AAPL | buy | 0.022803830513232964 | 6,189,022.49 | 141,133.41990454707 |
| **Total** | | | | **566,231.08169666455** (computed) |

## Order / fill matching

15 orders, 15 fills. Matched order by order on `fill.orderId`:

- Orders without a fill: **none** (all 15 carry status `filled` and have exactly one fill).
- Fills without an order: **none** (all 15 `orderId` values resolve to a listed order).
- Fill `units` and `priceIdr` are identical to the matching order's `units` and `priceIdr` for all 15 pairs.
- Position quantity vs net filled quantity per symbol: XOM, NVDA, GLD and AAPL tie (Δ ≤ 3e-18); IWM and XLE net to 0 and hold no position.

## Arithmetic checks

| # | Check | Computed | Recorded | Δ |
|---|---|---|---|---|
| 1 | Σ position value vs gross | 566,231.08169666455 | 566,231.0816966646 | 5e-14 (tie) |
| 2 | Cash + Σ position value vs NAV | 1,228,387.1304450961 | 941,448.6129541076 | **+286,938.5174909885** |
| 3 | Cash + signed net (long − short) vs NAV | 941,448.61295410764 | 941,448.6129541076 | 4e-11 (tie) |
| 4 | Long − short vs recorded net | 279,292.56420567615 | 279,292.56420567614 | 1e-11 (tie) |
| 5 | Gross ÷ NAV vs recorded leverage | 0.6014466153 | 0.6014466152538337 | < 1e-9 (tie) |
| 6 | 0.002 × Σ order notional vs fees paid | 3,558.52322840458466 | 3,558.5232284045846 | 6e-14 (tie) |
| 7 | Capital − NAV vs realised + unrealised + fees | 58,551.387045892459 | 58,551.3870458924 | 6e-11 (tie) |
| 8 | drawdownPct × capital vs capital − NAV | 58,551.38704589242 | 58,551.3870458924 | 2e-8 (tie) |
| 9 | Σ order notional | 1,779,261.6142022924 | feesPaid ÷ Σ = 0.0020000000000000000 | — |

## Findings

1. **Cash + total market value does not equal NAV.** 662,156.0487484315 +
   566,231.0816966646 = 1,228,387.1304450961 against a recorded NAV of
   941,448.6129541076 — a difference of **286,938.5174909885**.
2. That difference equals twice the short GLD position value:
   2 × 143,469.2587454942 = 286,938.5174909884 (residual 1.0e-10). With the
   short valued as a liability — cash + (long − short) — the sum is
   941,448.61295410764, which agrees with recorded NAV to 4e-11.
3. Everything else in the record agrees: gross exposure (Δ 5e-14), net
   exposure (Δ 1e-11), leverage (Δ < 1e-9), fees (3,558.5232284045846 =
   0.002 × 1,779,261.6142022924 to 6e-14), the PnL/fee identity capital − NAV
   (Δ 6e-11), drawdown (Δ 2e-8), open-position count, and all 15 order/fill
   pairs including units and price.

No other disagreement was found. Position values also reproduce
quantity × price to within hand-check precision (best case 1.8e-11 on XOM,
worst case ≈ 1e-4 on NVDA/AAPL).
