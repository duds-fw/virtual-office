# Standing reconciliation — 2026-11-25 07:22

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt 1795591329899`. All amounts IDR.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000 |
| Realised P&L | -63,738.224991430 |
| Fees | -6,919.480564494 |
| Unrealised P&L | +4,053.890964257 |
| Computed NAV | 933,396.185408333 |
| Stated `account.nav` | 933,396.185408333 |

- Unrealised = AAPL -201.200541669 + GLD +4,255.091505926 = +4,053.890964257.
- Difference: ~-4e-10 — floating point, not a break.

## Cash bridge from fills

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000 |
| 13 sell proceeds | +1,700,035.522760377 |
| 15 buy costs | -1,759,704.759486464 |
| Fees | -6,919.480564494 |
| Computed cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.282709420 |

- Difference: ~-2e-10 — floating point.
- Fee identity: 0.002 x (1,700,035.522760377 + 1,759,704.759486464 = 3,459,740.282246842) = 6,919.480564493683, exactly `feesPaid`.

## Gross, net, identity

- Gross: AAPL 140,646.178966284 + GLD 140,661.276267371 = 281,307.455233655; stated `account.gross` 281,307.4552336553 (diff ~-4e-11).
- Net: AAPL +140,646.178966284, GLD -140,661.276267371 = -15.097301086620; stated `account.net` -15.097301086614607 (diff ~-5e-12).
- NAV identity: cash 933,411.282709420 + net -15.097301086615 = 933,396.185408333 = stated nav (0 at printed precision).
- Leverage: gross / nav = 0.301380549472; stated `account.leverage` 0.30138054947223897.

## Counts

- `account.openPositions` 2 = positions array 2 (AAPL buy, GLD sell).
- Orders 28, all `status: "filled"`; fills 28; 28 distinct `orderId` values, one fill per order, no orphan fill.
- Drawdown (1,000,000 - nav) / 1,000,000 = 0.066603814592; stated 0.06660381459166692.

## Defect (non-numeric)

- All 28 fills carry `currency: "USD"` beside `priceIdr` while capital, prices, notionals and account are IDR. Labelling defect: nominal amounts stay correct, but an FX-aware consumer would misclassify the book. Fix is outside this read-only patrol.

## Not measurable from this snapshot

- Lot-level cost basis and pre-window opening positions are absent, so realised P&L cannot be rebuilt fill-by-fill; it is validated here through the NAV bridge and the exact fee identity.

Verdict: RECONCILED — every numeric bridge closes within 1e-9; one non-numeric USD label defect.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
