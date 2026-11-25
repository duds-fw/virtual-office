# Standing reconciliation — 2026-11-25 09:02

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt: 1795597329831`. All amounts IDR; simulated book only.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000 |
| + Realised P&L | −63,738.224991430 |
| − Fees paid | −6,919.480564494 |
| + Unrealised P&L | +4,053.890964257 |
| = Derived NAV | 933,396.185408333 |
| Stated `account.nav` | 933,396.185408333 |
| Difference | −2.8e-10 (floating point) |

Unrealised = AAPL −201.200541669 + GLD +4,255.091505926.

## Cash bridge from fills

| Component | IDR |
|---|---:|
| Capital | 1,000,000.000000000 |
| + Sell proceeds (13 fills) | 1,700,035.522760377 |
| − Buy cost (15 fills) | −1,759,704.759486465 |
| − Fees paid | −6,919.480564494 |
| = Derived cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.282709420 |
| Difference | −4.0e-10 (floating point) |

Net fill cash flow −59,669.236726087 vs stated realised P&L −63,738.224991430: 4,068.988265343 gap from per-position cost-basis matching, not a cash break — the cash bridge ties.

## Positions, gross, net

- `positions` array = 2 (AAPL buy, GLD sell) = `account.openPositions` 2 — match.
- Gross: 140,646.178966284 + 140,661.276267371 = 281,307.455233655 vs stated 281,307.4552336553; diff −4.7e-11 (floating point).
- Net: long 140,646.178966284 − short 140,661.276267371 = −15.097301086620 vs stated −15.097301086614607; diff ~5e-12 (floating point).
- `net` is signed market value, not P&L; unrealised is reported separately.
- `cash + net` = 933,411.2827094197 − 15.097301086614607 = 933,396.185408333 = stated NAV; diff ~1e-11.

## Fill / order integrity

- Orders 28, all `status: filled`; fills 28; 28 distinct `orderId` links, one fill per order — match.
- No orphan fills, duplicate fills or unfilled orders in the snapshot.

## Defect (non-numeric)

- All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr`; order notionals, capital and account fields are IDR. The label contradicts the numeric unit — a labelling defect, not a numeric break.

Verdict: RECONCILED — every numeric bridge ties within floating-point tolerance; one currency-label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
