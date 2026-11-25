# Standing reconciliation — 2026-11-25 11:32

Source: `/home/stocks/state/business-snapshot.json`; `generatedAt` 1795606329850. All amounts IDR unless stated. Independent recomputation from snapshot fields only.

## NAV bridge

| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Realised P&L (stated) | -63,738.2249914303 |
| Fees paid (stated) | -6,919.4805644937 |
| Unrealised: AAPL | -201.2005416693 |
| Unrealised: GLD | +4,255.0915059260 |
| Unrealised sum | +4,053.8909642567 |
| Computed NAV | 933,396.1854083327 |
| Stated `account.nav` | 933,396.1854083331 |
| Difference | +0.0000000004 (~4e-10, float) |

## Cash bridge from fills

| Component | IDR |
|---|---:|
| Capital | 1,000,000.0000000000 |
| Sell proceeds (13 fills) | +1,700,035.5227603776 |
| Buy cost (15 fills) | -1,759,704.7594864647 |
| Fees | -6,919.4805644937 |
| Computed cash | 933,411.2827094192 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference | +0.0000000005 (~5e-10, float) |

Turnover 3,459,740.2822468423 × 0.002 = 6,919.4805644937, matching stated fees to ~2e-12. Fill-side flow (sells − buys) = -59,669.2367260871; it is cash flow, not realised P&L (-63,738.2249914303), which is cost-basis based. Realised + unrealised − flow = -15.0973010866, equal to stated `net`.

## Gross, net, positions

- Gross = AAPL 140,646.1789662843 + GLD 140,661.2762673709 = 281,307.4552336553 vs stated 281,307.4552336553 (diff ~4e-11).
- Net = signed positions +140,646.1789662843 − 140,661.2762673709 = -15.0973010866146 vs stated -15.097301086614607 (diff ~5e-12); also `nav − cash` = -15.0973010866.
- Unrealised sum +4,053.8909642567 is a separate measure from net -15.0973010866; no break.
- Leverage = gross/nav = 0.301380549472239; drawdown = (1,000,000 − nav)/1,000,000 = 0.0666038145916669.
- Positions array length 2 = `account.openPositions` 2 (AAPL buy, GLD sell).

## Fills vs orders

- Orders 28, fills 28; all orders `status: filled`; 13 sells and 15 buys in each set.
- 28 distinct `orderId` references, one fill per order; units and `priceIdr` match the paired order throughout.

## Non-numeric defect

All 28 fills carry `"currency": "USD"` while `priceIdr`, order `notionalIdr`, capital, cash and NAV are IDR. Label only: no FX conversion is applied and both bridges close, but a consumer trusting `currency` would misread these amounts.

## Verdict

RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
