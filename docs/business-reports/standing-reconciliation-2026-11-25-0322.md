# Standing reconciliation — 2026-11-25 03:22 tick
Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795576929842.
All amounts IDR. Delta = recomputed − stated. No prior-tick figures reused.
## 1. NAV bridge
| Component | Value (IDR) |
|---|---:|
| Capital | 1,000,000.000000 |
| Realised P&L | -63,738.22499143033 |
| Fees paid (subtract) | -6,919.480564493683 |
| Unrealised P&L (AAPL + GLD) | +4,053.890964256732 |
| **Recomputed NAV** | **933,396.185408332719** |
| Stated `account.nav` | 933,396.1854083331 |
| Delta | -3.81e-10 |
Unrealised parts: AAPL -201.20054166931698; GLD +4,255.091505926049.
## 2. Cash bridge from fills
Fill notional = units × `priceIdr`, carried on each paired order as `notionalIdr` (fills have no notional field).
| Component | Value (IDR) |
|---|---:|
| Sell proceeds, 13 fills | 1,700,035.522760377514 |
| Buy cost, 15 fills | -1,759,704.759486464530 |
| Net fill flow | -59,669.236726087016 |
| Fees paid | -6,919.480564493683 |
| **Recomputed cash** | **933,411.282709419301** |
| Stated `account.cash` | 933,411.2827094197 |
| Delta | -3.99e-10 |
## 3. Gross / net vs positions
| Position | Side | Value (IDR) | Unrealised (IDR) |
|---|---|---:|---:|
| AAPL 0.02179093985297899 | buy | 140,646.17896628432 | -201.20054166931698 |
| GLD 0.023709775007278763 | sell | 140,661.27626737094 | +4,255.091505926049 |
| Measure | Recomputed | Stated | Delta |
|---|---:|---:|---:|
| Gross | 281,307.455233655260 | 281,307.4552336553 | -4.0e-11 |
| Net | -15.097301086620000 | -15.097301086614607 | -5.4e-12 |
Cross-check: `cash + net` = 933,396.185408333093 vs stated NAV 933,396.1854083331 (-7e-15).
Cross-check: drawdown `(capital − nav)/capital` = 0.0666038145916669 vs 0.06660381459166692.
## 4. Counts
- `account.openPositions` 2 = `positions` array length 2. Match.
- `orders` 28 = `fills` 28; all 28 fill `orderId`s map 1:1 to orders, every order `status: filled`. Match.
## 5. Non-numeric defect
All 28 fills carry `currency: "USD"` beside an explicitly IDR-denominated `priceIdr` (e.g. `fil_mwd8hwod006`: 6,463,575.25). Capital, NAV and notionals are IDR. Mislabel only — no numeric impact; reconciliation used `priceIdr` as IDR.
All deltas are ≤ 4e-10: IEEE-754 rounding, not accounting breaks.
VERDICT: RECONCILED — every numeric bridge agrees within 4e-10, counts agree; one non-numeric currency-label defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
