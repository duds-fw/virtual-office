# Standing settlement patrol — task_3nh8z2 (2026-11-25 00:42)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795567329878). All numeric amounts IDR; arithmetic only, no state read beyond the snapshot.

## 1. NAV bridge
- Capital: 1,000,000.0000000000
- Realised P&L: -63,738.2249914303
- Fees paid: -6,919.4805644937
- Unrealised P&L: -1,198.0441910541 (AAPL -2,236.6109531304 + GLD +1,038.5667620764)
- Derived NAV (capital + realised − fees + unrealised): 928,144.2502530219
- Stated `account.nav`: 928,144.2502530223
- Δ (derived − stated): -0.0000000004 ≈ 4e-10 → floating-point, not a break.

## 2. Cash bridge from fills (28 fills: 13 sells, 15 buys)
- Sell proceeds (Σ units × priceIdr): 1,700,035.5227603776
- Buy cost: 1,759,704.7594864646
- Net trade flow: -59,669.2367260870
- Less fees -6,919.4805644937 → net flow: -66,588.7172905807
- Plus starting capital: 933,411.2827094193
- Stated `account.cash`: 933,411.2827094197
- Δ: -0.0000000004 ≈ 4e-10. Raw (flow − cash) is exactly -1,000,000 = capital base, not a break.

## 3. Gross / net vs positions
- Positions: AAPL buy 138,610.7685548232; GLD sell 143,877.8010112206.
- Gross Σ|value|: 282,488.5695660438 vs stated `gross` 282,488.5695660438 (Δ < 1e-10).
- Net Σ signed value (buy +, sell −): -5,267.0324563975 vs stated `net` -5,267.0324563975 (Δ < 1e-11).
- Cross-checks: cash + net = 928,144.2502530222 ≈ stated NAV (Δ < 1e-10); gross/NAV = 0.3043584761 ≈ stated leverage; (1e6 − NAV)/1e6 = 0.0718557497 ≈ stated drawdown.

## 4. Counts
- `account.openPositions`: 2 vs `positions.length`: 2 → Δ 0.
- `orders.length`: 28 (all `status: filled`) vs `fills.length`: 28 → Δ 0; every fill `orderId` maps 1:1 to an order id.

## 5. Non-numeric defect
- All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` (e.g. `fil_mwu2xtwj002` 5,883,337.14; `fil_mvy7m2kv002` 1,270,722.96). Capital, order notionals and account fields are IDR. The label contradicts the price field; both bridges above use `priceIdr` only, so totals are unaffected.

Verdict: RECONCILED — all numeric bridges close within ~4e-10; the only defect is the USD label on IDR fills.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
