# Standing reconciliation — 2026-11-25 11:02

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795604529856`. Amounts IDR.

## NAV bridge
- Capital: 1,000,000.000000000
- Realised P&L: −63,738.224991430
- Fees paid: −6,919.480564494
- Unrealised P&L: −201.200542 (AAPL) + 4,255.091506 (GLD) = +4,053.890964257
- Computed NAV: 933,396.185408333
- Stated `account.nav`: 933,396.1854083331
- Difference: +0.0000000004 — floating-point, not a break.

## Cash bridge from fills
- Sell proceeds (13 fills): 1,700,035.522760378
- Buy cost (15 fills): −1,759,704.759486465
- Net fill flow: −59,669.236726087
- Fees: −6,919.480564494
- Computed cash: 933,411.282709419
- Stated `account.cash`: 933,411.2827094197
- Difference: +0.0000000004 — floating-point, not a break.

## Positions, gross, net
- Gross: 140,646.178966284 (AAPL) + 140,661.276267371 (GLD) = 281,307.455233655; stated 281,307.4552336553; Δ ≈ +0.00000000004.
- Net: long AAPL 140,646.178966284 − short GLD 140,661.276267371 = −15.097301087; stated −15.097301086614607; Δ ≈ −0.000000000005.
- Leverage: gross / NAV = 0.301380549472; stated 0.30138054947223897.
- Open positions: stated 2; `positions` array length 2 (AAPL buy, GLD sell). Match.

## Counts and labelling
- Orders: 28, all `status: filled`. Fills: 28. Each `fill.orderId` resolves to an order. Match.
- Defect (labelling, non-numeric): all 28 fills carry `currency: "USD"` beside IDR `priceIdr`; capital, orders, notionals and account fields are IDR. No arithmetic impact; the tag is wrong.

## Cross-bridge identity
- Realised + unrealised = −59,684.334027174; net fill flow + net exposure = −59,684.334027174. Δ ≈ 0 (floating-point). Confirms the cash and NAV bridges describe the same book.

VERDICT: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
