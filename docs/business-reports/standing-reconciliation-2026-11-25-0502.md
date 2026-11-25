# Standing reconciliation — 2026-11-25 05:02 patrol

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795582929863. Recomputed independently from snapshot fields; amounts in IDR.

## 1. NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000 |
| Realised P&L | -63,738.224991 |
| Fees paid | -6,919.480564 |
| Unrealised P&L: AAPL -201.200542 + GLD +4,255.091506 | +4,053.890964 |
| Computed: capital + realised - fees + unrealised | 933,396.185408 |
| Stated `account.nav` | 933,396.185408 |
| Residual | ~4e-10 (floating point) |

Cross-check: `cash + net` = 933,411.282709 - 15.097301 = 933,396.185408, consistent with `account.nav`.

## 2. Cash bridge from fills

| Component | IDR |
|---|---:|
| Sell proceeds (13 fills) | +1,700,035.522760 |
| Buy cost (15 fills) | -1,759,704.759486 |
| Fees paid | -6,919.480564 |
| Computed: capital + proceeds - cost - fees | 933,411.282709 |
| Stated `account.cash` | 933,411.282709 |
| Residual | ~4e-10 (floating point) |

Traded notional 3,459,740.282247; stated fees equal 0.200% of it (6,919.480564), consistent with a flat per-fill fee.

## 3. Gross / net vs positions

- AAPL buy: units 0.02179093985297899 x 6,454,342.03 = valueIdr 140,646.17896628432, unrealised -201.20054166931698.
- GLD sell: units 0.023709775007278763 x 5,932,628.05 = valueIdr 140,661.27626737094, unrealised +4,255.091505926049.
- Gross from positions: 281,307.45523365526 vs stated `account.gross` 281,307.4552336553; diff ~4e-11.
- Net from positions (long minus short): -15.09730108661462 vs stated `account.net` -15.097301086614607; diff <1e-11.
- Implied leverage gross/nav 0.301380549 vs stated 0.301380549; no break.

## 4. Counts and integrity

- `account.openPositions` 2 vs `positions` array length 2: diff 0.
- Fills 28 vs orders 28: 28 unique `orderId` values map 1:1 to 28 unique order ids, all orders `status: filled`.
- Fill side, units and priceIdr match the paired order in every pair; no orphan or duplicate fill.

## 5. Labelling defect (non-numeric)

All 28 fills carry `currency: "USD"` next to IDR-denominated `priceIdr` (e.g. fil_mwu2xtwj002: priceIdr 5883337.14, currency USD). Capital is IDR and every numeric bridge above closes in IDR with no FX conversion, so this is a metadata label defect only; it does not create a numeric break but would mislead any consumer that trusts `currency`.

Verdict: RECONCILED — all four bridges and both counts close within floating-point tolerance; one non-numeric currency label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
