# Standing reconciliation — 2026-11-25 07:32 UTC

Source: `/home/stocks/state/business-snapshot.json` (`generatedAt` `1795591929863`, date 2026-11-25). Simulated book, IDR. Components recomputed from the snapshot; difference = computed − stated.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Realised P&L | −63,738.2249914303 |
| Fees paid | −6,919.4805644937 |
| Unrealised P&L (AAPL −201.2005416693; GLD +4,255.0915059260) | +4,053.8909642567 |
| Computed NAV | 933,396.1854083327 |
| Stated `account.nav` | 933,396.1854083331 |
| Difference | −0.0000000004 (~4e-10, float) |

Realised P&L is cost-basis matched, not aggregate sell−buy: `realised = (sell−buy) + net − unrealised` gives −63,738.2249914304 (diff 3e-11).

## Cash bridge from fills

| Component | IDR |
|---|---:|
| Sell proceeds (13 fills) | 1,700,035.5227603775 |
| Buy cost (15 fills) | −1,759,704.7594864645 |
| Net trade flow | −59,669.2367260870 |
| Fees (0.2% of 3,459,740.282246842 gross notional) | −6,919.4805644937 |
| Computed cash | 933,411.2827094193 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference | +0.0000000004 (~4e-10, float) |

## Gross, net, counts

- Position values: AAPL 140,646.1789662843 + GLD 140,661.2762673709 = 281,307.4552336553; stated `gross` 281,307.4552336553; diff ~0.
- `net` = nav − cash = −15.097301086614607; stated `net` −15.097301086614607; diff 0.
- `openPositions` 2 = positions array 2 (AAPL buy, GLD sell).
- Fills 28 = orders 28; all orders `status: "filled"`; every `fill.orderId` maps 1:1 to a unique order — no orphan or double fills.
- `leverage` 0.3013805495 = gross/nav; `drawdownPct` 0.0666038146 = (capital − nav)/capital.

## Non-numeric defect

- All 28 fills carry `currency: "USD"` beside `priceIdr` (e.g. 5,883,337.14 per GLD unit) while capital, orders and account are IDR. Labelling defect only; arithmetic uses `priceIdr`, so no numeric break.

Verdict: RECONCILED

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
