# Standing reconciliation — snapshot 1795589529876

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25). All amounts IDR; Δ = derived − stated.

## NAV bridge
- Capital: 1,000,000.000000000000
- Realised P&L: −63,738.224991430330
- Fees paid: −6,919.480564493683
- Unrealised P&L: +4,053.890964256732 (AAPL −201.200541669317; GLD +4,255.091505926049)
- Derived NAV: 933,396.1854083327
- Stated `account.nav`: 933,396.1854083331 — Δ ≈ +4e-13 (float)
- Cross-check: cash + net = 933,411.2827094197 − 15.097301086614607 = 933,396.1854083331 (exact)

## Cash bridge (fills; units × priceIdr = order notionalIdr, 1:1)
- Sell proceeds (13 fills): 1,700,035.5227603775
- Buy cost (15 fills): −1,759,704.7594864646
- Net trade cash: −59,669.2367260871
- Fees: −6,919.480564493683
- Derived cash (capital + net trade cash − fees): 933,411.2827094192
- Stated `account.cash`: 933,411.2827094197 — Δ ≈ +5e-13 (float)
- Fee check: gross traded 3,459,740.282246842 × 0.002 = 6,919.480564493684 (Δ ≈ 1e-12)
- Realised vs net trade cash: −63,738.22499143033 vs −59,669.2367260871; Δ −4,068.988265343 = open-position cash (GLD short +144,916.367773297 plus AAPL long −140,847.379507954). Not a break.

## Positions
- AAPL long: 0.02179093985297899 × 6,454,342.03 = 140,646.17896628432
- GLD short: 0.023709775007278763 × 5,932,628.05 = 140,661.27626737094 (signed −)
- Gross derived: 281,307.45523365526; stated 281,307.4552336553 — Δ ≈ 4e-14
- Net derived: −15.097301086620; stated −15.097301086614607 — Δ ≈ 5e-12
- AAPL unrealised ties: 140,646.17896628432 − 140,847.37950795362 = −201.200541669317
- Leverage 0.301380549472239 = gross/nav; drawdown 0.06660381459166692 = 1 − nav/capital

## Counts / integrity
- `openPositions` 2 = `positions` array 2
- `orders` 28; `fills` 28; all orders `status: filled`; 28 unique orderIds matched 1:1
- Breakdown: 13 sells / 15 buys over 6 symbols (AAPL, GLD, IWM, NVDA, XOM, XLE)

## Defect
- All 28 fills carry `currency: "USD"` beside IDR `priceIdr`; order notionals and capital are IDR. Labelling defect only — no numeric impact on any bridge above.

Verdict: RECONCILED — all bridges tie within ≤5e-12; residuals are floating-point, one non-numeric label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
