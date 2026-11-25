# Standing reconciliation — 2026-11-25 09:42

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795599729845. All figures IDR; independent recomputation from the snapshot only.

## NAV bridge

| Component | Value |
|---|---:|
| Capital | 1,000,000.000000000 |
| Realised P&L | -63,738.224991430 |
| Fees paid | -6,919.480564494 |
| Unrealised P&L (AAPL -201.200541669 + GLD +4,255.091505926) | +4,053.890964257 |
| Computed NAV | 933,396.185408333 |
| Stated `account.nav` | 933,396.185408333 |
| Difference | ~-4e-10 (floating point) |

Cross-check: `account.cash` 933,411.2827094197 + `account.net` -15.097301086614607 = 933,396.1854083331 = stated NAV. Drawdown 6.660381% = 1 - NAV/capital; leverage 0.301381 = gross/NAV.

## Cash bridge from fills

Per-fill proceeds = units × `priceIdr`; the 28 fills map 1:1 to 28 orders with identical units/price, so the orders' precomputed `notionalIdr` is the same product.

| Component | Value |
|---|---:|
| Sell proceeds (13 fills) | +1,700,035.522760378 |
| Buy cost (15 fills) | -1,759,704.759486465 |
| Net fill cash flow | -59,669.236726087 |
| Fees | -6,919.480564494 |
| Capital + net flow - fees | 933,411.282709419 |
| Stated `account.cash` | 933,411.282709420 |
| Difference | ~-4e-10 (floating point) |

Bridge identity: realised + unrealised = -59,684.334027174 = net fill cash flow + net position exposure (-59,669.236726087 - 15.097301087); the two bridges are the same book, not two conflicting ledgers.

## Positions and counts

- Gross: AAPL 140,646.178966284 + GLD 140,661.276267371 = 281,307.455233655 vs stated `account.gross` 281,307.4552336553; difference ~-5e-11 (floating point).
- Net: long AAPL 140,646.178966284 minus short GLD 140,661.276267371 = -15.097301086615 vs stated `account.net` -15.097301086614607; difference ~-1e-14 (floating point).
- AAPL: 0.02179093985297899 units × 6,454,342.03; GLD short: 0.023709775007278763 units × 5,932,628.05. Unrealised signs agree with side.
- Position count: `positions` array = 2; `account.openPositions` = 2; difference 0.
- Fills 28 vs orders 28; all orders `status: filled`; every fill `orderId` matches one order and each order has one fill; difference 0.

## Defect (non-numeric)

All 28 fills carry `currency: "USD"` next to an IDR-denominated `priceIdr`, while `capital`, orders and account totals are IDR. This is a labelling defect in metadata only: it enters no arithmetic above and changes no balance. If a downstream consumer trusts `currency`, it will misstate this book as USD.

## Verdict

RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
