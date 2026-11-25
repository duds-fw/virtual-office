# Standing reconciliation — 2026-11-25 03:32

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795577529871. All figures IDR; independent arithmetic from snapshot fields only.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000000 |
| + Realised P&L | -63,738.224991430330 |
| - Fees paid | -6,919.480564493683 |
| + Unrealised P&L (AAPL -201.200541669317; GLD +4,255.091505926049) | +4,053.890964256732 |
| Computed NAV | 933,396.185408332719 |
| Stated `account.nav` | 933,396.185408333100 |
| Difference | -0.000000000381 |

Realised cross-check from fills: net trade flow -59,669.236726087016 plus open-position signed cost basis -4,068.9882653433 = -63,738.2249914304, vs stated -63,738.2249914303 (~1e-10). Fees equal 0.2% of total traded notional 3,459,740.282246842.

## Cash bridge (28 fills)

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000000 |
| + Sell proceeds (13 fills) | 1,700,035.522760377514 |
| - Buy cost (15 fills) | -1,759,704.759486464530 |
| - Fees paid | -6,919.480564493683 |
| Computed cash | 933,411.282709419301 |
| Stated `account.cash` | 933,411.282709419700 |
| Difference | -0.000000000399 |

## Gross / net vs positions

| Measure | Computed from `positions[]` | Stated `account` | Difference |
|---|---:|---:|---:|
| Gross (sum valueIdr) | 281,307.455233655260 | 281,307.455233655300 | -0.000000000040 |
| Net (AAPL long +140,646.178966284320; GLD short -140,661.276267370940) | -15.097301086620 | -15.097301086614607 | -0.000000000005 |

`cash + net` = 933,411.282709419700 - 15.097301086614607 = 933,396.185408333100, exactly the stated NAV. Differences near 1e-9 are floating-point residue, not breaks.

## Counts

| Measure | Snapshot | Derived | Difference |
|---|---:|---:|---:|
| Open positions | `account.openPositions` 2 | `positions[]` length 2 | 0 |
| Fills vs orders | 28 fills | 28 orders, all `status: filled` | 0 |

All 28 `fills[].orderId` values map 1:1 to the 28 `orders[].id` values; no orphan or duplicate fill.

## Labelling defect (non-numeric)

All 28 fills carry `currency: "USD"` beside `priceIdr` values in the millions (e.g. `fil_mwu2xtwj002`, `priceIdr` 5,883,337.14). That label is wrong for the IDR-denominated price; it is metadata only and does not affect any numeric bridge above, which uses `priceIdr` / `notionalIdr`.

Verdict: RECONCILED.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
