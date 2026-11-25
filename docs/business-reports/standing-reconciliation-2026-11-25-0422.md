# Standing Reconciliation — 2026-11-25 04:22

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795580529843). Simulated book, IDR.

## NAV bridge (IDR)
- Capital: 1,000,000.000000000
- + Realised P&L: -63,738.224991430
- - Fees paid: -6,919.480564494
- + Unrealised P&L: +4,053.890964257 (AAPL -201.200541669; GLD +4,255.091505926)
- = Computed NAV: 933,396.185408333
- Stated account.nav: 933,396.185408333
- Difference: ~4e-10 (floating point)

## Cash bridge from fills (IDR)
- Sell proceeds (13 filled sells): 1,700,035.522760378
- Buy cost (15 filled buys): 1,759,704.759486465
- Net trade flow (sells - buys): -59,669.236726087
- Capital + net - fees: 933,411.282709419
- Stated account.cash: 933,411.282709420
- Difference: ~5e-10 (floating point)

## Gross / net vs positions
- Position values: AAPL 140,646.178966284 (buy); GLD 140,661.276267371 (sell)
- Gross = |AAPL| + |GLD| = 281,307.455233655; stated 281,307.4552336553; diff ~4e-11
- Net = AAPL - GLD = -15.097301086; stated -15.097301086614607; diff ~5e-12
- Identity NAV = cash + net = 933,411.282709420 - 15.097301087 = 933,396.185408333; holds
- Leverage gross/nav = 0.301380549; stated 0.301380549472239; consistent
- Drawdown 1 - nav/capital = 0.066603815; stated 0.066603814591667; consistent

## Counts
- account.openPositions 2 = positions array length 2
- orders 28 = fills 28 (1:1 by orderId, all status filled)

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` (and IDR capital/notionals/NAV/cash). Misleading label only; no numeric impact — reconciliation uses priceIdr/notionalIdr, which tie.

## Verdict
RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
