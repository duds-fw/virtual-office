# Standing settlement patrol — 2026-11-25 02:32

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795573929842). Simulated IDR book. Independent arithmetic; no state written.

## NAV bridge (IDR)

| Component | Value |
|---|---:|
| Capital | 1,000,000.000000000000 |
| Realised P&L | -63,738.224991430330 |
| Fees paid | -6,919.480564493683 |
| Unrealised P&L (AAPL -2,236.6109531304432 + GLD +1,038.5667620763525) | -1,198.044191054091 |
| Computed NAV | 928,144.2502530219 |
| Stated `account.nav` | 928,144.2502530223 |
| Difference | -0.0000000004 (~4e-10) |

Unrealised tie-out: AAPL mark 138,610.76855482318 minus buy 140,847.37950795362 = -2,236.61095313044; GLD short proceeds 144,916.36777329697 minus mark 143,877.80101122064 = +1,038.56676207633.

## Cash bridge from fills (IDR)

| Component | Value |
|---|---:|
| Capital | 1,000,000.000000000000 |
| Sell proceeds (13 fills) | +1,700,035.522760377600 |
| Buy cost (15 fills) | -1,759,704.759486464600 |
| Net fill flow | -59,669.236726087000 |
| Fees | -6,919.480564493683 |
| Computed cash | 933,411.2827094193 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference | -0.0000000004 (~4e-10) |

Fill-flow cross-check on realised P&L: net fill flow -59,669.2367260870 less open-basis net -4,068.98826534335 (AAPL buy 140,847.37950795362 minus GLD short proceeds 144,916.36777329697) = -63,738.22499143035 vs stated -63,738.22499143033 (delta ~2e-11).

## Positions, counts, integrity

- Gross: AAPL 138,610.76855482318 + GLD 143,877.80101122064 = 282,488.56956604382 vs stated 282,488.5695660438; delta ~2e-11.
- Net: long 138,610.76855482318 - short 143,877.80101122064 = -5,267.032456397457 vs stated -5,267.032456397457; delta 0.
- NAV cross-check: cash + net = 928,144.2502530222 vs stated nav 928,144.2502530223; delta ~1e-10.
- Position count: `account.openPositions` 2 vs `positions[]` length 2; delta 0.
- Fills vs orders: 28 fills vs 28 orders, all status `filled`, 1:1 on `orderId`; delta 0.
- Fill units reconcile to position units: AAPL 0.02179093985297899; GLD 0.022847996072243058 + 0.0008617789350357057 = 0.023709775007278763.

## Non-numeric defect

All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` (e.g. `fil_mwu2xtwj002` priceIdr 5,883,337.14). Orders use `notionalIdr` and capital/fees are IDR, so the label is wrong for every fill. It is a labelling defect only: arithmetic above uses `priceIdr`, and no numeric break results.

All reported differences are ~1e-9 or smaller: floating-point accumulation, not settlement breaks.

VERDICT: RECONCILED

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
