# Standing reconciliation — 2026-11-25 02:22Z

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795573329860. All amounts IDR. Differences below 1e-8 are floating-point noise, not book breaks.

## NAV bridge

- Capital: +1,000,000.000000000000
- Realised P&L (stated): -63,738.224991430330
- Fees paid (stated): -6,919.480564493683
- Unrealised: AAPL -2,236.610953130443 + GLD +1,038.566762076353 = -1,198.044191054091
- Computed NAV: 928,144.250253021896
- Stated `account.nav`: 928,144.250253022300
- Difference: ~4.0e-10 (floating point)
- Cross-check `cash + net` = 928,144.250253022243, difference from stated NAV ~6e-14

## Cash bridge

- Sell proceeds, 13 fills: +1,700,035.522760377600
- Buy cost, 15 fills: -1,759,704.759486464500
- Net fill flow: -59,669.236726086900
- Fees: -6,919.480564493683
- Capital: +1,000,000.000000000000
- Computed cash: 933,411.282709419417
- Stated `account.cash`: 933,411.282709419700
- Difference: ~2.8e-10 (floating point)

## Positions, gross/net, counts

- AAPL long 0.02179093985297899 @ 6,360,935.76 = 138,610.768554823180, unrealised -2,236.610953130443
- GLD short 0.023709775007278763 @ 6,068,290.44 = 143,877.801011220640, unrealised +1,038.566762076353
- Gross computed 282,488.569566043820 vs stated 282,488.569566043800; diff ~2e-11
- Net computed -5,267.032456397460 vs stated -5,267.032456397457; diff ~3e-12
- Open position units trace fills: AAPL buy 0.02179093985297899 net of round trip; GLD net short 0.023709775007278763 after five sells and four buys — both match
- Position count 2 (`positions` array) vs `account.openPositions` 2; diff 0
- Fills 28 vs orders 28 (all `status: filled`); 1:1 on `orderId`, 13 sells / 15 buys; diff 0
- Realised P&L independently derived as `(sell-buy) + net - unrealised` = -63,738.224991430270 vs stated -63,738.224991430330; diff ~6e-11

## Defects (non-numeric)

- All 28 fills carry `"currency": "USD"` beside IDR `priceIdr`, while `capital.currency` and every book total are IDR. Labelling defect only: no FX conversion appears in any bridge and the IDR arithmetic closes.

## Not measured

- Per-fill fee schedule (only aggregate `account.feesPaid` is present), lot-level FIFO provenance of realised P&L, external venue prices.

Verdict: RECONCILED — all bridges and counts agree within 1e-9; one non-numeric currency-label defect recorded.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
