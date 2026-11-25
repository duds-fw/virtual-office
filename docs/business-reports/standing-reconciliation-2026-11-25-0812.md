# Standing settlement patrol — task_vym7do

Source: `/home/stocks/state/business-snapshot.json` (generatedAt `1795594329879`). All amounts IDR; read-only reconciliation of the simulated book.

## NAV bridge
- Capital: 1,000,000.00
- Realised P&L: −63,738.22499143033
- Fees paid: −6,919.480564493683
- Unrealised P&L: +4,053.890964256732 (AAPL −201.200541669317; GLD +4,255.091505926049)
- Derived NAV (capital + realised − fees + unrealised): 933,396.185408332719
- Stated `account.nav`: 933,396.1854083331; Δ ≈ −3.8e-10 (floating-point, not a break)
- Independent cross-check: cash + net = 933,396.185408333085; Δ ≈ 1e-14.

## Cash bridge from fills
- Fills: 28 (13 sells, 15 buys); each fill's units × `priceIdr` equals its order's `notionalIdr`.
- Sell proceeds: 1,700,035.522760377514
- Buy cost: 1,759,704.759486464530
- Trade flow (sells − buys): −59,669.236726087016
- Less fees: −6,919.480564493683
- Derived cash (capital + trade flow − fees): 933,411.2827094193
- Stated `account.cash`: 933,411.2827094197; Δ < 1e-9 — floating-point.
- Fill-derived realised on closed lots: −63,738.224991430366 vs stated −63,738.22499143033; Δ ≈ 4e-11. Open lots excluded: AAPL buy cost 140,847.37950795362; GLD sell proceeds 144,916.367773296974.

## Gross, net and counts
- Gross: 140,646.17896628432 + 140,661.27626737094 = 281,307.45523365526 vs stated 281,307.4552336553; Δ ≈ 4e-11.
- Net: +140,646.17896628432 − 140,661.27626737094 = −15.09730108662 vs stated −15.097301086614607; Δ ≈ 5e-12.
- `account.openPositions` 2 = `positions` array length 2.
- Fills 28 = orders 28; every fill maps 1:1 to a `filled` order with matching units and `priceIdr`; no orphan, missing or duplicate fill.

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside IDR `priceIdr` prices and an IDR-denominated book (`capital.currency: "IDR"`). The label contradicts the price field; arithmetic above used `priceIdr` as IDR, so no numeric break.

## Verdict
RECONCILED — all bridges close within 1e-9; only defect is the USD label on IDR fill prices.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
