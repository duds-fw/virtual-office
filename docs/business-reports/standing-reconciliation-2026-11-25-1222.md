# Standing settlement reconciliation — 2026-11-25 12:22

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795609329878, simulated book, all amounts IDR.
Method: independent recomputation from `capital`, `account`, `positions`, `orders`, `fills` in that snapshot only.

## 1. NAV bridge

| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000 |
| + Realised P&L | -63,738.224991 |
| − Fees paid | -6,919.480564 |
| + Unrealised P&L (AAPL -201.200542 GLD +4,255.091506) | +4,053.890964 |
| = Computed NAV | 933,396.1854083327 |
| Stated `account.nav` | 933,396.1854083331 |
| Difference (stated − computed) | +4.0e-10 |

Unrealised sum equals the two position `unrealisedPnlIdr` values; no other term needed.
Secondary check: `cash + net` = 933,411.2827094197 − 15.097301086614607 = 933,396.1854083331, exactly the stated NAV.

## 2. Cash bridge from fills

Notional per fill = `units × priceIdr`, matching the sibling order's `notionalIdr`.

| Component | Count | Value (IDR) |
|---|---:|---:|
| + Sell proceeds | 13 | 1,700,035.5227603775 |
| − Buy cost | 15 | -1,759,704.7594864645 |
| Net trade flow | 28 | -59,669.2367260870 |
| − Fees paid | — | -6,919.480564493683 |
| = Computed cash | — | 933,411.2827094193 |
| Stated `account.cash` | — | 933,411.2827094197 |
| Difference (stated − computed) | — | +4.1e-10 |

## 3. Gross / net / positions

| Measure | Recomputed from `positions` | Stated | Difference |
|---|---:|---:|---:|
| Gross (Σ abs `valueIdr`) | 281,307.45523365526 | 281,307.4552336553 | ~4e-11 |
| Net (AAPL +140,646.178966 long, GLD −140,661.276267 short) | -15.09730108661462 | -15.097301086614607 | ~1e-14 |
| Leverage (gross / NAV) | 0.3013805494722389 | 0.30138054947223897 | ~7e-17 |

Each `valueIdr` equals `units × priceIdr` for its position; the long and short legs offset to -15.10 IDR net.
`account.drawdownPct` 0.06660381459166692 agrees with 1 − NAV/capital.

## 4. Counts and integrity

- `account.openPositions` 2 = `positions.length` 2 (AAPL buy, GLD sell). Match.
- `orders.length` 28 = `fills.length` 28; 13 sells and 15 buys on each side.
- Every fill `orderId` maps to one filled order with the same symbol, side, units and `priceIdr`; no orphan or duplicate fill.

## 5. Non-numeric defect

All 28 fills carry `currency: "USD"` while their `priceIdr` is an IDR per-unit price in the millions and `capital`, orders and account are IDR. This is a labelling defect only: it does not enter any arithmetic above and the bridges close on the IDR figures.

## Verdict

RECONCILED — every difference is ≤ 1e-9 (floating-point accumulation), no numeric break.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
