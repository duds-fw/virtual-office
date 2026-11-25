# Standing reconciliation — 2026-11-25 04:52

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795582329859 (2026-11-25). All amounts IDR. Independent recomputation from snapshot fields only.

## NAV bridge

| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000000000 |
| Realised P&L | -63,738.224991430330 |
| Fees paid | -6,919.480564493683 |
| Unrealised P&L (AAPL -201.200541669317 + GLD +4,255.091505926049) | +4,053.890964256732 |
| Computed NAV | 933,396.185408332719 |
| Stated `account.nav` | 933,396.185408333100 |
| Difference (computed - stated) | -0.000000000381 |

Difference is ~3.8e-10: floating-point summation, not a break. Cross-check: `cash` + `net` = 933,411.2827094197 - 15.097301086614607 = 933,396.1854083331, exactly the stated NAV.

## Cash bridge from fills

| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000000000 |
| Sell proceeds (13 fills) | +1,700,035.522760377514 |
| Buy cost (15 fills) | -1,759,704.759486464500 |
| Fees paid | -6,919.480564493683 |
| Net fill flow (proceeds - cost) | -59,669.236726086986 |
| Computed cash | 933,411.282709419286 |
| Stated `account.cash` | 933,411.282709419700 |
| Difference (computed - stated) | -0.000000000414 |

Difference is ~4.1e-10: floating-point, not a break. Fill notionals reproduce `units x priceIdr` in every row.

## Gross, net and positions

| Check | Computed from `positions` | Stated `account` | Difference |
|---|---:|---:|---:|
| Gross (sum of absolute `valueIdr`) | 281,307.455233655260 | 281,307.455233655300 | ~4e-11 |
| Net (buy +, sell -) | -15.097301086620000 | -15.097301086614607 | ~5e-12 |
| Unrealised P&L | 4,053.890964256732 | (bridge component) | n/a |

`leverage` = gross / NAV = 0.301380549472239, matches stated 0.30138054947223897. `drawdownPct` = (1,000,000 - NAV) / 1,000,000 = 0.066603814591667, matches stated. All differences are floating-point scale.

## Counts and integrity

- `account.openPositions` = 2; `positions` array length = 2 (AAPL buy, GLD sell). Match.
- `orders` = 28; `fills` = 28; all 28 orders have `status: "filled"`. Match.
- Every fill `orderId` resolves to exactly one order; no duplicate, orphan or missing fill.
- Fill units and `priceIdr` equal the parent order's units and `priceIdr` for all 28 pairs.

## Non-numeric defect

All 28 fills carry `"currency": "USD"` beside an IDR-denominated `priceIdr`, while capital, orders (`notionalIdr`), positions (`valueIdr`) and the account are IDR. The label is wrong; it does not enter any arithmetic above and causes no numeric break.

Verdict: RECONCILED — every bridge ties to stated values within floating-point tolerance; one labelling defect logged, no numeric break.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
