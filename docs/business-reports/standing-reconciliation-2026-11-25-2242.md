# Standing reconciliation — 2026-11-25 22:42

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795560129803). All figures IDR.

## NAV bridge
| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000000 |
| + Realised P&L | -63,738.224991430 |
| − Fees paid | -6,919.480564494 |
| + Unrealised (AAPL -2,236.610953130; GLD +1,038.566762076) | -1,198.044191054 |
| = Computed NAV | 928,144.250253022 |
| Stated `account.nav` | 928,144.250253022 |
| Difference | ~4e-13 (floating point) |

Also: cash + signed position values = 933,411.282709420 + 138,610.768554823 − 143,877.801011221 = 928,144.250253022 = stated nav (difference 0).

## Cash bridge from fills
Fills carry `units` × `priceIdr`, matching each order's `notionalIdr` 1:1 (28 fills / 28 orders).

| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000000 |
| + Sell proceeds (13 fills) | +1,700,035.522760378 |
| − Buy cost (15 fills) | -1,759,704.759486464 |
| − Fees paid | -6,919.480564494 |
| = Computed cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.282709420 |
| Difference | ~3e-13 (floating point) |

Cross-check: net trade cash (sell − buy) = -59,669.236726087 = realised P&L − signed open cost basis (-4,068.988265343); agrees to ~1e-10.

## Gross / net / counts
| Check | Computed | Stated | Difference |
|---|---:|---:|---:|
| Gross (sum abs values) | 282,488.569566044 | 282,488.569566044 | ~2e-11 |
| Net (long − short) | -5,267.032456397 | -5,267.032456397 | ~3e-12 |
| Leverage gross/nav | 0.304358476055 | 0.304358476055 | ~0 |
| Open positions | 2 (AAPL, GLD) | `account.openPositions` 2 | 0 |
| Fills vs orders | 28 / 28; all `filled`; unique orderId | — | 0 |

## Defect (non-numeric)
All 28 fills carry `"currency": "USD"` beside `priceIdr` (e.g. `fil_mwu2xtwj002`: `priceIdr` 5,883,337.14, `currency` "USD"). Capital, account fields and every price are IDR, so the label is wrong. No numeric effect — the bridges use `priceIdr` and `units`, not the label — but it is a misleading metadata defect.

Not measured: external price-feed correctness, fee-rate derivation, drawdown and strategy metrics (outside the account fields used here).

RECONCILED — all numeric bridges agree with the stated account to floating-point tolerance; one non-numeric currency-label defect noted.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
