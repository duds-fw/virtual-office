# Standing settlement patrol — 2026-11-25 00:12

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795565529859). All figures IDR unless noted.

## NAV bridge
| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000 |
| + Realised P&L | -63,738.224991430 |
| - Fees paid | -6,919.480564494 |
| + Unrealised P&L (AAPL -2,236.610953; GLD +1,038.566762) | -1,198.044191054 |
| = Computed NAV | 928,144.250253022 |
| Stated `account.nav` | 928,144.250253022 |
| Δ (computed - stated) | ~-4e-10 (float) |

## Cash bridge (fills: units x priceIdr)
| Component | IDR |
|---|---:|
| 13 sell proceeds | 1,700,035.522760378 |
| 15 buy costs | -1,759,704.759486465 |
| - Fees paid | -6,919.480564494 |
| + Capital | 1,000,000.000000000 |
| = Computed cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.2827094197 |
| Δ (computed - stated) | ~-4e-10 (float) |

## Positions and counts
- Gross: AAPL 138,610.768554823 + GLD 143,877.801011221 = 282,488.569566044; stated 282,488.5695660438; Δ ~2e-11.
- Net: AAPL long +138,610.768554823 + GLD short -143,877.801011221 = -5,267.032456397; stated -5,267.032456397457; Δ ~4e-12.
- NAV = cash + net: 933,411.2827094197 - 5,267.032456397457 = 928,144.250253022; stated 928,144.2502530223; Δ ~1e-10.
- Open positions: `account.openPositions` 2 = positions array 2 (AAPL buy, GLD sell).
- Fills 28 = orders 28; all 28 orders `status: filled`; each `fill.orderId` maps 1:1 to an order id; no orphans.
- Realised cross-check: -63,738.224991430 (closed round trips) + 144,916.367773297 (open GLD short proceeds) - 140,847.379507954 (open AAPL long cost) = -59,669.236726087 = fill sell-buy flow.
- Drawdown: (1,000,000 - 928,144.2502530223)/1,000,000 = 0.0718557497469777 = stated.

## Non-numeric defect
- All 28 fills carry `"currency": "USD"` beside IDR-denominated `priceIdr` (e.g. `fil_mwu2xtwj002` priceIdr 5,883,337.14; order notional 5,070.136014965214).
- Label defect only: reconciliation uses `priceIdr` directly, no FX applied; no NAV/cash impact.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
