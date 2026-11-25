# Standing reconciliation — 2026-11-25 08:32 (snapshot 1795595529838)

Source: `/home/stocks/state/business-snapshot.json` (read-only). All amounts IDR.

## NAV bridge
- Capital 1,000,000.000000 + realised P&L -63,738.224991 - fees 6,919.480564 + unrealised P&L 4,053.890964 = 933,396.185408
- Unrealised = AAPL -201.200542 + GLD +4,255.091506.
- Computed 933,396.1854083327 vs stated `account.nav` 933,396.1854083331; difference 3.5e-13 (floating point).
- Drawdown 0.06660381459166692 = (1,000,000 - nav) / capital; leverage 0.30138054947223897 = gross / nav.

## Cash bridge from fills
- Orders 28 = fills 28; 13 sell fills, 15 buy fills. Every `fill.orderId` resolves to one `status: filled` order with matching units and price.
- Sell proceeds 1,700,035.5227603775; buy cost 1,759,704.7594864645; net trade cash -59,669.2367260870.
- Fees 6,919.480564493683 = 0.002 x 3,459,740.282246842 total traded notional (cross-check on turnover).
- Capital + net trade cash - fees = 933,411.2827094193 vs stated `account.cash` 933,411.2827094197; difference 3.6e-13 (floating point).

## Positions
- Gross = |AAPL 140,646.178966284| + |GLD 140,661.276267371| = 281,307.4552336553, stated `account.gross` 281,307.4552336553 (difference ~4e-14).
- Signed net = +140,646.178966284 - 140,661.276267371 = -15.0973010866, stated `account.net` -15.097301086614607 (difference ~5e-12).
- Net equals cash - nav in magnitude: 933,411.2827094197 - 933,396.1854083331 = 15.0973010866.
- `account.openPositions` 2 = positions array length 2 (AAPL long, GLD short). Position `valueIdr` = units x `priceIdr` for both rows.

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` while `priceIdr`, orders, positions and capital are IDR. Labelling defect only: no FX conversion is applied in the arithmetic, so it does not create a numeric break.

## Verdict
RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
