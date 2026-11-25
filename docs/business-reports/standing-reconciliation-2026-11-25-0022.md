# Standing reconciliation — 2026-11-25 00:22

Source: `/home/stocks/state/business-snapshot.json`; all amounts IDR.

## NAV bridge
- capital 1,000,000.000000; realised -63,738.224991; fees -6,919.480564; unrealised -1,198.044191 (AAPL -2,236.610953, GLD +1,038.566762)
- computed 928,144.250253; `account.nav` 928,144.250253; diff +4.0e-10 (floating point)
- cross-check: cash 933,411.282709 + net -5,267.032456 = 928,144.250253 ✓

## Cash bridge from fills
- sells (13) +1,700,035.522760; buys (15) -1,759,704.759486; fees -6,919.480564
- computed 933,411.282709; `account.cash` 933,411.282709; diff +4.8e-10 (floating point)
- fee proof: Σ order notional 3,459,740.282247 × 0.002 = 6,919.480564 = stated `feesPaid` ✓
- realised proof: fills net -59,669.236726 − open flow +4,068.988265 = -63,738.224991 = `realizedPnl` (diff 1.2e-10)
- each fill `units × priceIdr` equals its order `notionalIdr` ✓

## Gross / net / counts
- gross: AAPL 138,610.768555 + GLD 143,877.801011 = 282,488.569566; stated 282,488.569566; diff ~2e-11
- net: 138,610.768555 − 143,877.801011 = -5,267.032456; stated -5,267.032456; diff 0
- position values = units × current `priceIdr`; unrealised = summed position P&L ✓
- positions: `openPositions` 2 = positions array length 2 ✓
- fills/orders: 28 fills = 28 orders, all `status: filled`, 28 unique `orderId`s, 1:1 ✓
- open units: AAPL buy 0.021790939853 = position units; GLD sells 0.022847996072 + 0.000861778935 = 0.023709775007 ✓

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside IDR `priceIdr` (e.g. `fil_mwu2xtwj002`, priceIdr 5,883,337.14). Capital, notionals and `capital.currency` are IDR. Mislabelled field only; no numeric effect on any bridge.

VERDICT: RECONCILED — all numeric differences ≤ 5e-10; one labelling defect only.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
