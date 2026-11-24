# Standing settlement reconciliation — 2026-11-25 22:22

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795558929848). Read-only. All figures IDR. Differences near 1e-9 are floating-point, not breaks.

## NAV bridge
- Capital: 1,000,000.000000
- Realised P&L: -63,738.224991
- Fees paid: -6,919.480564
- Unrealised P&L (AAPL -2,236.610953 + GLD +1,038.566762): -1,198.044191
- Derived NAV: 928,144.250253
- Stated `account.nav`: 928,144.250253
- Difference: ~4.0e-10 (floating-point).

## Cash bridge from fills
- Fill notional = `units × priceIdr`; agrees with order `notionalIdr`.
- Sell proceeds (13 fills): 1,700,035.522760
- Buy cost (15 fills): -1,759,704.759486
- Fees: -6,919.480564
- Derived cash: 933,411.282709
- Stated `account.cash`: 933,411.282709
- Difference: ~4.0e-10 (floating-point).
- Fee cross-check: 0.002 × (sells + buys) = 6,919.480565 vs stated 6,919.480565 (≈1e-12).

## Gross / net vs positions
- Position values: AAPL 138,610.768555 (long); GLD 143,877.801011 (short side, positive value).
- Gross derived 282,488.569566 vs stated 282,488.569566; diff ~2e-11.
- Net derived -5,267.032456 vs stated -5,267.032456; diff ~3e-12.
- `cash + net` = 928,144.250253 = `nav`; diff ~6e-11. Leverage 0.3043585 matches stated 0.304358476.

## Counts and integrity
- `account.openPositions` 2 = `positions` array 2 (AAPL, GLD).
- Orders 28, fills 28; every order `status: filled`; each fill `orderId` maps 1:1 to an order (13 sells, 15 buys); no duplicate or orphan fill.
- Labelling defect (non-numeric): all 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` (capital, fees and NAV are IDR too). Mislabel only: arithmetic uses `priceIdr`, so it is not a numeric break.

## Verdict
RECONCILED — every bridge closes within floating-point tolerance; sole defect is the USD label on IDR fills.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
