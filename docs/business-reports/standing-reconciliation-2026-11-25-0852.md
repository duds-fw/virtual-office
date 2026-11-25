# Standing settlement reconciliation — 2026-11-25 08:52

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795596729857`. Independent recomputation from snapshot fields only. All amounts IDR unless stated.

## NAV bridge

| Component | Value (IDR) |
|---|---:|
| capital.amount | 1,000,000.0000000000 |
| account.realizedPnl | −63,738.2249914303 |
| feesPaid (subtracted) | −6,919.4805644937 |
| unrealised P&L (AAPL −201.2005416693 + GLD +4,255.0915059260) | +4,053.8909642567 |
| **Computed NAV** | **933,396.1854083328** |
| account.nav (stated) | 933,396.1854083331 |
| Difference | −0.0000000003 (~3e-10) |

Cross-check: cash 933,411.2827094197 + net −15.0973010866 = 933,396.1854083331 (stated NAV).

## Cash bridge from fills

| Component | Value (IDR) |
|---|---:|
| capital | 1,000,000.0000000000 |
| sell proceeds (13 fills) | +1,700,035.5227603776 |
| buy cost (15 fills) | −1,759,704.7594864644 |
| feesPaid | −6,919.4805644937 |
| **Computed cash** | **933,411.2827094195** |
| account.cash (stated) | 933,411.2827094197 |
| Difference | −0.0000000002 (~2e-10) |

Fill notionals recomputed as units × priceIdr; they agree with order.notionalIdr. Net trade flow −59,669.2367260868; stated realisedPnl −63,738.2249914303 implies closed-trade fees ≈4,068.9882653435 within total fees (inference, not separately disclosed in snapshot).

## Gross, net, exposure

- Sum of position valueIdr magnitudes: 140,646.1789662843 (AAPL) + 140,661.2762673709 (GLD) = **281,307.4552336553**; stated gross 281,307.4552336553 (Δ ~4e-11).
- Signed sum: +140,646.1789662843 (buy) − 140,661.2762673709 (sell) = **−15.0973010866146**; stated net −15.0973010866146 (Δ ~5e-12).
- gross / nav = 0.301380549472239; stated leverage 0.301380549472239 (Δ 0).

## Counts

- account.openPositions 2 vs positions array length 2: match (AAPL buy, GLD sell).
- fills 28 vs orders 28: match; every order status is `filled` and every fill.orderId maps 1:1 to an order.id. No orphan fill, no unfilled order, no duplicate orderId.

## Defect (non-numeric)

All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr`, while capital, account and orders are labelled IDR. This is a labelling defect only: all arithmetic uses `priceIdr` and the bridges above reconcile, so no numeric break is attributable to it.

## Verdict

RECONCILED — all bridges and counts agree within floating-point tolerance (~1e-9 or smaller); no numeric break.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
