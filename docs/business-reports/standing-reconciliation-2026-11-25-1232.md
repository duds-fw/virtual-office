# Standing settlement reconciliation — 2026-11-25 12:32

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795609929859`. Arithmetic from that file only; all amounts IDR.

## NAV bridge
- Capital 1,000,000.000000000 + realised −63,738.224991430 − fees 6,919.480564494 + unrealised 4,053.890964257 = 933,396.185408333
- Unrealised: AAPL −201.200541669 + GLD +4,255.091505926.
- Stated `account.nav` 933,396.185408333; difference ~4e-10 (float rounding).
- Cross-check: cash 933,411.282709420 + net −15.097301087 = 933,396.185408333.

## Cash bridge (28 fills, units × priceIdr = matching order notionalIdr)
- Sell proceeds (13) 1,700,035.522760378; buy cost (15) −1,759,704.759486465.
- Net trade cash −59,669.236726087; less fees −6,919.480564494.
- Computed cash 933,411.282709419; stated `account.cash` 933,411.282709420; difference ~3e-10.

## Realised P&L cross-check
- Open-position net cash: GLD short proceeds 144,916.367773297 − AAPL long cost 140,847.379507954 = +4,068.988265343.
- Closed-trade cash −59,669.236726087 − 4,068.988265343 = −63,738.224991430 = stated `realizedPnl` (diff ~1e-10).

## Gross / net vs positions
- Long AAPL 140,646.178966284 + short GLD 140,661.276267371 = 281,307.455233655 = stated `gross` (diff ~5e-11).
- Signed +140,646.178966284 − 140,661.276267371 = −15.097301087 = stated `net` (diff <1e-11).
- `leverage` gross/NAV 0.301380549 = stated 0.301380549472239; drawdown 6.660% = 1 − NAV/capital.

## Counts and labels
- `account.openPositions` 2 = `positions[]` 2 (AAPL, GLD).
- `orders[]` 28 = `fills[]` 28; 1:1 on `orderId`, all `status: filled`.
- Non-numeric defect: all 28 fills carry `currency: "USD"` beside `priceIdr`; every notional and account field is IDR. Label-only — arithmetic uses `priceIdr`, so no numeric break, but the denomination tag is wrong.
- Risk context: killSwitch false; 2/6 positions, gross 30.1%/100%, leverage 0.30/2, drawdown 6.66%/25%, tradesToday 0/20.

Verdict: RECONCILED — every bridge agrees within 1e-9; only defect is the USD label on IDR fills.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
