# Standing settlement patrol — task_pzhe85

Book date 2026-11-25; source `/home/stocks/state/business-snapshot.json` (generatedAt 1795568529852). All amounts IDR. Δ = derived − stated.

## NAV bridge
- Capital 1,000,000.0000000000
- Realised P&L −63,738.2249914303
- Fees −6,919.4805644937
- Unrealised P&L −1,198.0441910541 (AAPL −2,236.6109531304; GLD +1,038.5667620764)
- Derived NAV 928,144.2502530219; stated `account.nav` 928,144.2502530223; Δ ≈ −4e-10 (floating point).

## Cash bridge from fills
- Sell proceeds (13 fills) 1,700,035.5227603776
- Buy cost (15 fills) −1,759,704.7594864645
- Fees −6,919.4805644937
- Derived cash 933,411.2827094194; stated `account.cash` 933,411.2827094197; Δ ≈ −3e-10 (floating point).
- Cross-check: fill net −59,669.23672608687 vs cash-implied −59,669.23672608662; Δ ≈ −2.5e-10.

## Gross / net / positions
- Gross: 138,610.7685548232 (AAPL long) + 143,877.8010112206 (GLD short) = 282,488.5695660438; stated 282,488.5695660438; Δ 0.
- Net: +138,610.7685548232 − 143,877.8010112206 = −5,267.0324563975; stated −5,267.0324563975; Δ ≈ −3e-12.
- `account.openPositions` 2 = `positions[]` length 2.
- GLD short basis = 139,846.2317583318 + 5,070.1360149652 = 144,916.3677732970; less value 143,877.8010112206 = +1,038.5667620764; agrees with position unrealised.
- AAPL basis 140,847.3795079536 less value 138,610.7685548232 = −2,236.6109531304; agrees with position unrealised.

## Fills vs orders
- `fills[]` 28, `orders[]` 28; every order status `filled`; 28 distinct `orderId` values, one fill per order, no orphan or duplicate fills.
- Fill units and `priceIdr` match the parent order on all 28 records.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` beside an IDR-denominated `priceIdr` (e.g. `fil_mwu2xtwj002`, 0.0008617789 × 5,883,337.14); capital, orders and positions are IDR. Labelling defect only — arithmetic used `priceIdr`, never the tag.

## Secondary identities
- gross/nav = 0.3043584760548 = stated leverage.
- (1,000,000 − nav)/1,000,000 = 0.0718557497470 = stated drawdownPct.
- All numeric comparisons agree within floating-point noise; the USD tag is the sole anomaly.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
