# Standing settlement patrol — 2026-11-25 04:02

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795579329872, date 2026-11-25. All amounts IDR. Differences ≲1e-9 are IEEE-754 round-off, not breaks.

## NAV bridge

| Component | IDR |
|---|---|
| `capital.amount` | 1,000,000.000000000000 |
| Realised P&L | −63,738.224991430330 |
| Fees paid | −6,919.480564493683 |
| Unrealised P&L (2 positions) | +4,053.890964256732 |
| Computed NAV | 933,396.185408332719 |
| Stated `account.nav` | 933,396.185408333100 |
| Difference | −3.8e-10 (round-off) |

Cross-check: `cash + net` = 933,411.2827094197 − 15.097301086614607 = 933,396.1854083331, exact to stated precision.

## Cash bridge from fills

| Component | IDR |
|---|---|
| `capital.amount` | 1,000,000.000000000000 |
| Sell proceeds (13 fills) | +1,700,035.522760377514 |
| Buy cost (15 fills) | −1,759,704.759486464530 |
| Fees paid (28 fills) | −6,919.480564493683 |
| Computed cash | 933,411.282709419301 |
| Stated `account.cash` | 933,411.282709419700 |
| Difference | −4.0e-10 (round-off) |

Net fill flow = −59,669.23672608698. Implied fee rate ≈20 bps of 3,459,740.282248842 total traded notional (computed fees differ from stated by ~4e-12).

## Gross, net and positions

- Gross: 140,646.17896628432 (AAPL) + 140,661.27626737094 (GLD) = 281,307.45523365526 vs stated `gross` 281,307.4552336553 → −4e-11.
- Net: +140,646.17896628432 − 140,661.27626737094 = −15.09730108662 vs stated `net` −15.097301086614607 → ~5e-12.
- Unrealised: AAPL −201.20054166931698; GLD +4,255.091505926049; sum +4,053.890964256732.
- `account.openPositions` 2 = `positions.length` 2 (AAPL long, GLD short).

## Fills vs orders

- `orders.length` 28, all `status: "filled"`; `fills.length` 28; 1:1 `orderId`→`fill.id`, with side, units and `priceIdr` matching. No orphan, duplicate or unfilled-order fill.
- Fill net units reproduce the open book: AAPL +0.02179093985297899, GLD −0.023709775007278763 (13 sells, 15 buys).

## Labelling defect (non-numeric)

- All 28 fills carry `currency: "USD"` while `priceIdr` is IDR and `capital.currency` is IDR. This is a mislabel only: reconciliation used the values as IDR as named, and no currency conversion was applied. No numeric break is attributable to it.

Verdict: RECONCILED — all bridges close within 4e-10; counts and labels checked; one non-numeric currency mislabel outstanding.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
