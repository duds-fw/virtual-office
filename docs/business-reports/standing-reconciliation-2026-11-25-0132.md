# Standing reconciliation — 2026-11-25 01:32 (task_z4h7qe)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795570329844). Simulated book; amounts IDR unless noted.

## NAV bridge
- Capital: 1,000,000.000000
- Realised P&L: -63,738.224991
- Fees paid: -6,919.480564
- Unrealised P&L (AAPL -2,236.610953 + GLD +1,038.566762): -1,198.044191
- Computed NAV: 928,144.250253
- Stated `account.nav`: 928,144.250253
- Difference (computed − stated): -4.0e-10 — floating-point, not a break.

## Cash bridge (28 fills)
- Sell proceeds (13 fills): 1,700,035.522760
- Buy cost (15 fills): -1,759,704.759486
- Fees: -6,919.480564
- Computed cash: 933,411.282709
- Stated `account.cash`: 933,411.282709
- Difference: -4.0e-10 — floating-point, not a break.

## Positions and exposure
- `gross` = Σ|valueIdr| = 138,610.768555 (AAPL) + 143,877.801011 (GLD) = 282,488.569566; stated 282,488.569566; diff ~2e-14.
- `net` = Σ signed valueIdr = +138,610.768555 − 143,877.801011 = -5,267.032456; stated -5,267.032456; diff 0.
- `openPositions`: stated 2, `positions[]` length 2 (AAPL buy, GLD sell) — match.
- Cross-check: cash + net = 928,144.250253 ≈ nav (diff < 1e-10).

## Orders / fills
- Orders: 28 (all status `filled`); fills: 28; 1:1 on `orderId` → `id`, no orphan or duplicate fills.
- Units and prices match on every paired order/fill; order `notionalIdr` equals units × priceIdr.

## Non-numeric defect
- All 28 fills carry `"currency": "USD"` beside IDR-denominated `priceIdr` (and IDR order notionals). Mislabelled denomination: zero arithmetic impact here, but any downstream FX conversion keyed on that field would corrupt the book. Fix the label, not the balances.

Verdict: RECONCILED — all numeric bridges close to ~1e-9 or better; the USD label is a non-numeric defect only.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
