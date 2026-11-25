# Standing reconciliation — 2026-11-25 05:22

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795584129843`. All amounts IDR; simulated book.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000000 |
| + Realised P&L | -63,738.224991430330 |
| − Fees paid | -6,919.480564493683 |
| + Unrealised P&L | +4,053.890964256732 |
| = Computed NAV | 933,396.185408332719 |
| Stated `account.nav` | 933,396.185408333100 |
| Difference | -0.000000000381 (~4e-10) |

Unrealised = AAPL -201.200541669317 + GLD +4,255.091505926049. Difference is floating-point, not a break.

## Cash bridge from fills

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000000 |
| + Sell proceeds (13 fills) | 1,700,035.522760377600 |
| − Buy cost (15 fills) | -1,759,704.759486464300 |
| − Fees paid | -6,919.480564493683 |
| = Computed cash | 933,411.282709419617 |
| Stated `account.cash` | 933,411.282709419700 |
| Difference | -0.000000000083 (~1e-10) |

Fill notional = units × priceIdr; each ties to its order's `notionalIdr`. Fees = 0.20% of 3,459,740.282405842 gross turnover (6,919.480564493683).

Fill net flow = -59,669.2367260867. Stated realised P&L = -63,738.2249914303; gap -4,068.9882653434 is exactly the open-lot basis excluded from realised: +140,847.3795079536 (AAPL long entry) − 144,916.3677732970 (GLD short entry, the two sells 139,846.2317583318 + 5,070.1360149652). Adjusted realised = -63,738.2249914301, diff 2.8e-13.

## Gross, net, position count

- Gross = |140,646.17896628432| + |140,661.27626737094| = 281,307.45523365526 vs stated 281,307.4552336553 (diff ~4e-11).
- Net = +140,646.17896628432 − 140,661.27626737094 = -15.09730108662 vs stated -15.097301086614607 (diff ~5e-12); equals NAV − cash = -15.0973010866.
- `account.openPositions` = 2; `positions` array length = 2 (AAPL long, GLD short). Match.

## Fills vs orders

- Orders 28 (all `status: filled`); fills 28; 13 sell / 15 buy. Every `fill.orderId` resolves to exactly one order and vice versa. No orphan or duplicate fill.

## Labelling defect (non-numeric)

All 28 fills carry `currency: "USD"` beside an IDR-denominated `priceIdr`, while capital, orders and account are IDR. Misleading label only; no numeric effect — the cash bridge uses priceIdr × units and reconciles.

## Verdict

RECONCILED — every bridge closes to within 1e-9; only defect is the USD label on IDR fills.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
