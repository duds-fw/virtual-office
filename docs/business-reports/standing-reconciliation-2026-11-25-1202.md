# Standing reconciliation — 2026-11-25 12:02 patrol

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795608129890`. All amounts IDR; deltas are computed minus stated.

## NAV bridge
- Capital: 1,000,000.000000
- Realised P&L: −63,738.224991
- Fees paid: −6,919.480564
- Unrealised P&L: +4,053.890964 (AAPL −201.200542; GLD +4,255.091506)
- Computed NAV: 933,396.185408; stated `account.nav`: 933,396.1854083331
- Delta ≈ +4e-13 — floating-point noise, not a break.
- Drawdown cross-check: 1 − NAV/capital = 0.066603815, equals stated `drawdownPct`.

## Cash bridge (from fills)
- 13 sell proceeds: 1,700,035.522760
- 15 buy costs: −1,759,704.759486
- Fees: −6,919.480564 (= 0.2% of 3,459,740.282247 gross turnover)
- Capital + net flow − fees = 933,411.282709; stated `account.cash`: 933,411.2827094197
- Delta ≈ +4e-13 — floating-point noise, not a break.

## Gross / net vs positions
- Gross: 140,646.178966 (AAPL) + 140,661.276267 (GLD) = 281,307.455233; stated 281,307.4552336553; Δ ≈ −4e-14.
- Net: +140,646.178966 − 140,661.276267 = −15.097301; stated −15.097301086615; Δ ≈ 5e-12.
- Leverage = gross/nav = 0.301380549; stated 0.301380549472.
- NAV identity: cash + net = 933,411.282709 − 15.097301 = 933,396.185408, matches stated NAV (Δ ≈ 0).

## Counts
- `account.openPositions` = 2; `positions.length` = 2 — match (AAPL long, GLD short).
- `orders.length` = 28, `fills.length` = 28; each `fill.orderId` maps 1:1 to a status-filled order.
- Side split 13 sells / 15 buys in both arrays; fill units × `priceIdr` reproduce linked order `notionalIdr`.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` beside IDR `priceIdr` (e.g. GLD 5,883,337.14); orders, positions and account are IDR-denominated. Labelling defect only — no numeric value is affected, but a consumer trusting `currency` would mislabel the fills.

## Verdict
- RECONCILED — every bridge closes within floating-point tolerance; one cosmetic currency-label defect.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
