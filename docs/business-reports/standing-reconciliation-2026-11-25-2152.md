# Standing reconciliation — 2026-11-25 21:52

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795557129813). Simulated book, IDR.

## NAV bridge

- capital: 1,000,000.000000
- realised P&L: -63,738.22499143033
- fees paid: -6,919.480564493683
- unrealised P&L (AAPL -2,236.6109531304432 + GLD +1,038.5667620763525): -1,198.0441910540907
- computed NAV: 928,144.2502530219
- stated `account.nav`: 928,144.2502530223
- difference: -0.0000000004 (~4e-10, floating-point)

## Cash bridge (28 fills: 13 sells, 15 buys)

- sell proceeds: 1,700,035.5227603775
- buy cost: -1,759,704.7594864645
- net trades: -59,669.2367260870
- fees: -6,919.480564493683
- computed cash: 933,411.2827094193
- stated `account.cash`: 933,411.2827094197
- difference: -0.0000000005 (~5e-10, floating-point)

## Gross, net, positions

- AAPL value: 138,610.76855482318 (buy, unrealised -2,236.6109531304432)
- GLD value: 143,877.80101122064 (sell, unrealised +1,038.5667620763525)
- computed gross (sum of absolute values): 282,488.56956604382
- stated `account.gross`: 282,488.5695660438; difference: +0.00000000002
- computed net (signed positions): -5,267.03245639746
- stated `account.net`: -5,267.032456397457; difference: -0.000000000003
- `cash + net`: 928,144.2502530222 vs stated NAV 928,144.2502530223 (~6e-14)
- `account.openPositions`: 2 vs `positions.length`: 2; difference: 0
- `orders.length`: 28 vs `fills.length`: 28; one fill per `orderId`, all `status: filled`

## Non-numeric finding

All 28 fills carry `currency: "USD"` beside IDR-priced `priceIdr` (and IDR-denominated order notionals, capital and account fields). This is a labelling defect in the fill schema; no numeric bridge depends on the field.

## Outcome

No numeric break: all four bridges agree within floating-point tolerance (~1e-9). The only finding is the USD/IDR label mismatch on fills.

Verdict: RECONCILED

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
