# Standing reconciliation — 2026-11-25 02:52 UTC

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795575129862). Simulated book, IDR. Float-noise tolerance: |diff| <= 1e-9.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000 |
| + realised P&L | -63,738.224991 |
| - fees paid | -6,919.480565 |
| + unrealised P&L (AAPL -2,236.610953 + GLD +1,038.566762) | -1,198.044191 |
| = derived NAV (928,144.2502530219) | 928,144.250253 |
| Stated `account.nav` (928,144.2502530223) | 928,144.250253 |
| Difference | ~4.0e-10 |

Cross-check: cash + net = 933,411.2827094197 - 5,267.032456397457 = 928,144.2502530222; diff ~5.7e-11 vs `account.nav`.

## Cash bridge from fills

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000 |
| + 13 sell fills (Σ units x priceIdr) | 1,700,035.522760 |
| - 15 buy fills (Σ units x priceIdr) | -1,759,704.759486 |
| - fees paid | -6,919.480565 |
| = derived cash (933,411.2827094193) | 933,411.282709 |
| Stated `account.cash` (933,411.2827094197) | 933,411.282709 |
| Difference | ~4.0e-10 |

Net fill proceeds -59,669.236726; less fees = -66,588.717290 vs cash - capital = -66,588.717291.
Closed-trade check: net proceeds - open-position cashflow (+4,068.988265: GLD shorts +144,916.367773, AAPL buy -140,847.379508) = -63,738.224991; diff ~4e-11 vs `realizedPnl`.
Fees are stated (`feesPaid` 6,919.480565); no per-fill fee field exists to recompute them.

## Positions and counts

- Gross: |AAPL 138,610.768555| + |GLD 143,877.801011| = 282,488.569566 vs stated 282,488.569567 (diff ~2e-11).
- Net: +138,610.768555 - 143,877.801011 = -5,267.032456 vs stated -5,267.032456 (diff ~3e-15).
- Position count: `openPositions` 2 vs `positions` length 2: match (AAPL long, GLD short).
- Fills vs orders: 28 vs 28; 13 sell / 15 buy; each fill `orderId` resolves to one order, all `status: filled`.
- Units: AAPL 0.021790939853 equals its last buy fill; GLD 0.023709775007 equals its last two sell fills summed.

## Non-numeric defect

- All 28 fills carry `currency: "USD"` while `priceIdr` is IDR and capital/cash/NAV/limits are IDR. Labelling defect only; numeric bridges use `priceIdr`, so no accounting break.

## Verdict

RECONCILED — all bridges within 1e-9; the currency label defect is non-numeric and remains open.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
