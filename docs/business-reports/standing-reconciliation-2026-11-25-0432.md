# Standing reconciliation — 2026-11-25 04:32

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795581129917.
All amounts IDR. Arithmetic done from this snapshot only; no state read or written besides the source and this report.

## NAV bridge
| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Realised P&L | -63,738.2249914303 |
| Fees paid | -6,919.4805644937 |
| Unrealised P&L (AAPL -201.2005416693; GLD +4,255.0915059260) | +4,053.8909642567 |
| Derived NAV | 933,396.1854083328 |
| Stated `account.nav` | 933,396.1854083331 |

Difference (stated − derived) ≈ 3e-10: floating-point, not a break.
Cross-check: `cash + net` = 933,411.2827094197 − 15.0973010866 = 933,396.1854083331, exactly stated NAV.

## Cash bridge from fills
| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Sell proceeds (13 fills, `units × priceIdr`) | +1,700,035.5227603776 |
| Buy cost (15 fills, `units × priceIdr`) | -1,759,704.7594864646 |
| Fees paid | -6,919.4805644937 |
| Derived cash | 933,411.2827094193 |
| Stated `account.cash` | 933,411.2827094197 |

Difference ≈ 4e-10: floating-point, not a break. Fill notional equals the corresponding order `notionalIdr` in every case.

## Gross, net and counts
- Gross from positions: 140,646.1789662843 (AAPL) + 140,661.2762673709 (GLD) = 281,307.4552336553; stated `account.gross` identical (Δ < 1e-10).
- Net from positions: long 140,646.1789662843 − short 140,661.2762673709 = -15.0973010866146; stated `account.net` -15.0973010866146 (Δ ~1e-14).
- `account.openPositions` 2 vs `positions[]` length 2: match; symbols AAPL (buy) and GLD (sell) are the only open positions.
- `fills[]` 28 vs `orders[]` 28: match; 13 sells and 15 buys in each; all 28 orders `status: filled`; all 28 fill `orderId` values map 1:1 to an order with matching side, units and price.
- Derived leverage gross/nav = 0.3013805495 vs stated 0.3013805495; derived drawdown (1,000,000 − nav)/1,000,000 = 0.0666038146 vs stated 0.0666038146.

## Labelling defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside `priceIdr` values (e.g. fill `fil_mwu2xtwj002`, `priceIdr` 5,883,337.14). Capital, account, orders and positions are IDR, and the reconciliations above use `priceIdr` directly, so the label does not change any number. It is still a defect: any consumer trusting `currency` would misreport the denomination or apply a spurious FX conversion. Recommend `currency: "IDR"` on fills.

## Verdict
RECONCILED — all bridges and counts close within floating-point tolerance; one non-numeric `currency` label defect noted above.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
