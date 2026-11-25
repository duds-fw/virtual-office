# Standing reconciliation — 2026-11-25 05:32

- Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795584729865`. All amounts IDR.
- Method: recomputed from `capital`, `positions`, `orders`, `fills`; compared with `account`. Read-only patrol.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000 |
| + Realised P&L | −63,738.224991430 |
| − Fees paid | −6,919.480564494 |
| + Unrealised P&L (positions) | +4,053.890964257 |
| Computed NAV | 933,396.185408333 |
| Stated `account.nav` | 933,396.185408333 |
| Δ | −4.1e−10 |

Unrealised = AAPL −201.200541669 + GLD +4,255.091505926.
Identity: `cash + net` = 933,411.2827094197 − 15.097301086615 = 933,396.1854083331 = stated NAV.

## Cash bridge from fills

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000 |
| + Sell proceeds (13 fills) | +1,700,035.522760378 |
| − Buy cost (15 fills) | −1,759,704.759486464 |
| − Fees paid | −6,919.480564494 |
| Computed cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.282709420 |
| Δ | −4.0e−10 |

Realised tie-out: net proceeds −59,669.236726087 less open-position cash +4,068.988265343 (GLD short +144,916.367773297, AAPL long −140,847.379507954) = −63,738.224991430 = stated realised P&L.

## Gross / net / counts

- Gross: 140,646.178966284 + 140,661.276267371 = 281,307.455233655 vs stated 281,307.4552336553 (Δ ≈ 4e−11).
- Net: +140,646.178966284 − 140,661.276267371 = −15.097301086620 vs stated −15.097301086614607 (Δ ≈ 5e−12).
- Leverage: gross/NAV = 0.301380549472 vs stated 0.30138054947223897.
- `openPositions` 2 = `positions.length` 2 (AAPL long, GLD short).
- Orders 28 (all `status: filled`) = fills 28; 28/28 fills map 1:1 to distinct `orderId`; no orphan or duplicate fills.

## Defect (non-numeric)

- All 28 fills carry `"currency": "USD"` while their `priceIdr` is IDR-scale (e.g. AAPL 6,463,575.25) and capital, orders and account are IDR. The label contradicts the field and the book's unit; arithmetic above uses `priceIdr` only. Labelling defect, not a numeric break.

## Verdict

RECONCILED — every bridge agrees within 1e−9 (floating-point noise); sole defect is the fill currency label.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
