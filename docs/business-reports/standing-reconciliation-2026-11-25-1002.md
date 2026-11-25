# Standing reconciliation — 2026-11-25 10:02

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795600929858. All amounts IDR. Method: arithmetic on snapshot fields only; no state writes.

## NAV bridge

| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000000000 |
| Realised P&L | −63,738.224991430330 |
| Fees paid | −6,919.480564493683 |
| Unrealised P&L: AAPL −201.200541669317 + GLD +4,255.091505926049 | +4,053.890964256732 |
| Computed NAV | 933,396.1854083327 |
| Stated `account.nav` | 933,396.1854083331 |
| Difference (stated − computed) | ≈ +4e-10 |

Independent cross-check: `cash + signed position values` = 933,411.2827094197 − 15.097301086614607 = 933,396.1854083331 = stated NAV. `NAV − capital + fees` = −59,684.3340271732 = realised + unrealised (−59,684.3340271736), Δ ≈ 4e-10. `drawdownPct` 0.06660381459166692 equals (capital − NAV)/capital.

## Cash bridge from fills

| Component | Value (IDR) |
|---|---:|
| Buy cost (15 fills, units × `priceIdr`) | 1,759,704.7594864645 |
| Sell proceeds (13 fills, units × `priceIdr`) | 1,700,035.5227603776 |
| Net fill flow (sells − buys) | −59,669.2367260869 |
| Fees (stated aggregate) | −6,919.480564493683 |
| Computed cash = capital + flow − fees | 933,411.2827094194 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference (stated − computed) | ≈ +3e-13 |

Differences at 1e-9 or smaller are floating-point accumulation, not breaks. Fees are not itemised on fills, so the bridge must use `account.feesPaid`.

## Gross / net vs positions

- Position `valueIdr`: AAPL 140,646.17896628432 (buy) + GLD 140,661.27626737094 (sell) = 281,307.45523365526; stated gross 281,307.4552336553; Δ ≈ −4e-11.
- Signed net = long − short = 140,646.17896628432 − 140,661.27626737094 = −15.097301086620; stated `account.net` −15.097301086614607; Δ ≈ −5e-12.
- `account.leverage` 0.30138054947223897 = gross / NAV; consistent to stated precision.

## Counts

- Positions array = 2; `account.openPositions` = 2. Match.
- Fills = 28; orders = 28 (13 sells, 15 buys in both). Every `fill.orderId` resolves to a filled order with equal units and `priceIdr`. Match.
- Fill notionals reproduce each order's `notionalIdr`; no duplicated or orphan fill ids.

## Non-numeric defect

All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr`. Capital, order notionals, position values and account balances are IDR (only `capital.currency` is set; fills have no FX rate). This is a labelling defect — misleading metadata, not a numeric break, because reconciliation uses `priceIdr`/`notionalIdr`. Recommend emitting `IDR` or omitting the field at the fill writer.

## Not independently measurable

Per-fill fees (only aggregate `feesPaid`) and realised P&L lot cost basis (only the aggregate `realizedPnl`) cannot be rebuilt from this snapshot; both were checked via the NAV and cash identities above.

**Verdict: RECONCILED**

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
