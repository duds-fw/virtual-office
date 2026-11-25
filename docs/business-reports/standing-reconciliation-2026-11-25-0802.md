# Standing settlement reconciliation — 2026-11-25 08:02

Source: `/home/stocks/state/business-snapshot.json` (generatedAt `1795593729847`); IDR simulated book. Components recomputed independently from the snapshot arrays.

## NAV bridge (IDR)
- Capital: 1,000,000.000000000
- Realised P&L: -63,738.224991430
- Fees: -6,919.480564494
- Unrealised P&L (AAPL -201.200541669; GLD +4,255.091505926): +4,053.890964257
- Computed: 1,000,000 - 63,738.224991430 - 6,919.480564494 + 4,053.890964257 = 933,396.185408333
- Stated `account.nav`: 933,396.1854083331
- Difference: -3.9e-10 — floating-point, not a break.
- Cross-check: cash + net exposure = 933,411.2827094197 + (-15.097301086614607) = 933,396.185408333.

## Cash bridge from fills (IDR)
- 28 fills (13 sells, 15 buys); notional = units x priceIdr; each fill maps 1:1 to an order.
- Sell proceeds: +1,700,035.522760378
- Buy cost: -1,759,704.759486465
- Fees (0.2% of 3,459,740.282246842 two-way notional): -6,919.480564494
- Computed: 1,000,000 + proceeds - cost - fees = 933,411.282709419
- Stated `account.cash`: 933,411.2827094197
- Difference: -3.9e-10 — floating-point, not a break.
- Realised P&L minus (proceeds - cost) = -4,068.988265343: open-position flows are cash but not realised (AAPL buy 140,847.379508; GLD short 139,846.231758 + add-on 5,070.136015).

## Gross, net and counts
- Gross: 140,646.178966284 + 140,661.276267371 = 281,307.455233655 vs stated 281,307.4552336553; diff ~4e-11.
- Net exposure: 140,646.178966284 - 140,661.276267371 = -15.097301086620 vs stated -15.097301086614607; diff ~5e-12.
- Positions: array 2 (AAPL buy, GLD sell) vs `account.openPositions` 2; diff 0.
- Fills 28 vs orders 28; all orders `status: filled`; all 28 `orderId` values resolve; no orphan fill or order.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` beside an IDR `priceIdr` (e.g. `fil_mwu2xtwj002`, 5,883,337.14). Labelling defect only: arithmetic uses `priceIdr`; no numeric break.

Verdict: RECONCILED.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
