# Standing reconciliation — 2026-11-25 10:22

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795602129885. Simulated book; all amounts IDR.

## NAV bridge — capital + realised − fees + unrealised

| Component | IDR |
|---|---:|
| `capital.amount` | 1,000,000.000000000 |
| `account.realizedPnl` | −63,738.224991430 |
| `account.feesPaid` (subtracted) | −6,919.480564494 |
| Unrealised: AAPL −201.200542 + GLD +4,255.091506 | +4,053.890964257 |
| Derived NAV | 933,396.185408333 |
| Stated `account.nav` | 933,396.185408333 |
| Δ | ~4e-10 — floating point |

## Cash bridge from fills — sell proceeds − buy cost − fees

13 sells (units × priceIdr) +1,700,035.522760378; 15 buys −1,759,704.759486465; fees −6,919.480564494; capital 1,000,000. Derived cash 933,411.282709419 vs stated `account.cash` 933,411.282709420 → Δ ~4e-10, floating point.

Realised cross-check: sells − buys − open net proceeds (GLD short 144,916.367773297 − AAPL long 140,847.379507954 = 4,068.988265343) = −63,738.224991430 vs stated −63,738.22499143033 → Δ ~4e-11.

## Gross / net / counts

| Check | Derived | Stated | Δ |
|---|---:|---:|---:|
| Gross (AAPL 140,646.178966 + GLD 140,661.276267) | 281,307.455233655 | 281,307.4552336553 | ~4e-11 |
| Net (long − short) | −15.097301087 | −15.097301086614607 | ~5e-12 |
| `cash + net` | 933,396.185408333 | `nav` 933,396.1854083331 | ~1e-14 |
| `gross / nav` | 0.301380549472 | 0.30138054947223897 | 0 |
| `openPositions` / `positions[]` | 2 | 2 | 0 |
| `orders[]` / `fills[]` | 28 / 28 | 28 each | 0 |

All 28 fills map 1:1 to 28 `orderId`s and every order is `status: "filled"`. The P&L bridge and the balance-sheet bridge close on the same NAV: open-position proceeds minus entry cost plus long/short mark-to-market equals the unrealised term.

## Non-numeric defect

Every fill carries `currency: "USD"` beside an IDR `priceIdr` (e.g. AAPL 6,454,342.03; GLD 5,883,337.14) while `capital.currency` is `"IDR"`. Labelling mismatch only: no conversion or scaling applied, field unused in the bridges above; a downstream consumer could mislabel or double-convert.

Verdict: RECONCILED — every bridge closes within floating-point tolerance; one labelling defect, no numeric break.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
