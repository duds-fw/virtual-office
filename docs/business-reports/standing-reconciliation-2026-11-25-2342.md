# Standing reconciliation — 2026-11-25 23:42 UTC

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795563729823). Simulated book, IDR. Computed from raw arrays, not stated totals.

## NAV bridge
- capital 1,000,000.0000000000
- + realised P&L -63,738.2249914303
- - fees 6,919.4805644937
- + unrealised -1,198.0441910541 (AAPL -2,236.6109531304; GLD +1,038.5667620764)
- = computed 928,144.2502530219; stated nav 928,144.2502530223
- diff +4e-13: floating point, not a break

## Cash bridge (fills)
- capital 1,000,000.0000000000
- + sells (13) 1,700,035.5227603775
- - buys (15) 1,759,704.7594864643
- - fees 6,919.4805644937
- = computed 933,411.2827094195; stated cash 933,411.2827094197
- diff +2e-10: floating point, not a break

## Gross / net vs positions
- gross = 138,610.7685548232 + 143,877.8010112206 = 282,488.5695660438; stated 282,488.5695660438; diff 0
- net = 138,610.7685548232 - 143,877.8010112206 = -5,267.0324563975; stated -5,267.032456397457; diff ~3e-12
- cash + net = 928,144.2502530222 vs nav 928,144.2502530223; diff ~1e-13
- gross/nav = 0.3043584760548 = stated leverage; (capital-nav)/capital = 0.0718557497469777 = stated drawdown

## Counts
- openPositions 2 vs positions[] 2: diff 0
- fills[] 28 vs orders[] 28; all orders "filled"; each fill.orderId maps 1:1: diff 0
- 13 sells / 15 buys; units and priceIdr match linked order on all 28

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside `priceIdr` (IDR); capital/account are IDR. Label defect only — numeric reconciliation used `priceIdr` and balances to ~2e-10; no FX applied. Orders have no currency field.

## Verdict
RECONCILED — all numeric bridges agree within floating-point noise (max diff 2e-10); no monetary break. Realised P&L and fees are stated inputs, not independently re-derived; cash+net=nav is the indirect check.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
