# Standing reconciliation — 2026-11-25 10:52

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795603929867`. All money IDR. Read-only patrol.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Realised P&L | -63,738.2249914303 |
| Fees paid | -6,919.4805644937 |
| Unrealised P&L (-201.2005416693 + 4,255.0915059260) | +4,053.8909642567 |
| Computed NAV | 933,396.1854083327 |
| Stated `account.nav` | 933,396.1854083331 |
| Difference | -0.0000000004 (~1e-9, floating-point) |

Unrealised is the sum of the two open positions' `unrealisedPnlIdr`.

## Cash bridge from 28 fills

| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Sell proceeds (13 sells) | +1,700,035.5227603775 |
| Buy cost (15 buys) | -1,759,704.7594864645 |
| Net fill flow | -59,669.2367260870 |
| Fees | -6,919.4805644937 |
| Computed cash | 933,411.2827094193 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference | -0.0000000004 (~1e-9, floating-point) |

Fill notionals were summed from `notionalIdr`, which equals `units × priceIdr` to float precision on all 28 records.

## Gross / net vs positions

- Positions: AAPL buy 140,646.1789662843; GLD sell 140,661.2762673709.
- Gross computed 281,307.4552336552 vs stated 281,307.4552336553: difference -0.0000000001.
- Net computed (+140,646.1789662843 - 140,661.2762673709) = -15.0973010866 vs stated -15.097301086614607: difference ~1e-11.
- `NAV - cash` = -15.0973010866, equal to net (no unexplained residue).
- Realised P&L (-63,738.2249914303) is not the raw fill flow (-59,669.2367260870); gap -4,068.9882653433. This is closed-position basis, not a break: unrealised 4,053.8909642567 + (flow - realised) 4,068.9882653433 = -15.0973010866, exactly net.

## Counts and labelling

- `account.openPositions` = 2; `positions[]` length = 2: match.
- `orders[]` = 28, all `status: filled`; `fills[]` = 28; every fill `orderId` maps 1:1 to an order, no orphan or duplicate fills.
- Non-numeric defect: all 28 fills carry `currency: "USD"` beside `priceIdr` values in the millions of IDR per unit. The label contradicts the priced field; numeric reconciliation uses `priceIdr` and is unaffected.

Verdict: RECONCILED

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
