# Standing reconciliation — 2026-11-25 22:02

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795557729803; date 2026-11-25). All amounts IDR unless noted. Δ = computed − stated; |Δ| ≲1e-9 is float noise, not a break.

## NAV bridge
- Capital 1,000,000.000000000000
- Realised P&L −63,738.224991430330
- Fees paid −6,919.480564493683
- Unrealised P&L −1,198.044191054091 (AAPL −2,236.610953130443 + GLD +1,038.566762076353)
- Computed NAV 928,144.250253021896
- Stated account.nav 928,144.250253022300
- Δ −0.000000000404 → float noise.

## Cash bridge from fills
- Sells (13 fills, units × priceIdr) 1,700,035.522760377514
- Buys (15 fills) −1,759,704.759486464530
- Net fill P&L −59,669.236726087016
- Fees −6,919.480564493683 (0.2% of 3,459,740.282246842 gross turnover)
- Computed cash 933,411.282709419302
- Stated account.cash 933,411.282709419700
- Δ −0.000000000398 → float noise.

## Gross / net vs positions
- AAPL buy valueIdr 138,610.768554823180
- GLD sell valueIdr 143,877.801011220640
- Gross computed 282,488.569566043820; stated 282,488.569566043800; Δ +0.000000000029.
- Net computed −5,267.032456397460; stated −5,267.032456397457; Δ −0.000000000003.
- cash + net = 928,144.250253022243 vs nav 928,144.250253022300; Δ −0.000000000057.

## Counts
- account.openPositions 2 vs positions[] 2 → Δ 0.
- fills[] 28 vs orders[] 28; every fill.orderId resolves to one filled order → Δ 0.

## Defect (non-numeric)
- All 28 fills have `currency: "USD"` beside IDR `priceIdr` (and IDR capital/orders/account). Label/unit defect only; no numeric effect.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
