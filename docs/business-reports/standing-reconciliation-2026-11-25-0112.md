# Standing settlement patrol — 2026-11-25 01:12 (task_8eivgr)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795569129842). All amounts IDR. Read-only reconciliation; no state write.

## NAV bridge

- Capital: 1,000,000
- Realised P&L: -63,738.22499143033
- Fees paid: -6,919.480564493683
- Unrealised P&L: -2,236.6109531304432 (AAPL) + 1,038.5667620763525 (GLD) = -1,198.0441910540907
- Derived NAV: 928,144.2502530219; stated `account.nav`: 928,144.2502530223; delta -4e-10 (floating point).
- Cross-check cash + net: 933,411.2827094197 - 5,267.032456397457 = 928,144.2502530222; delta to nav -2e-13.

## Cash bridge from fills

- Sell proceeds (13 sells): 1,700,035.5227603775 (sum of units x priceIdr, tied to order notionalIdr).
- Buy cost (15 buys): 1,759,704.7594864645.
- Fill cash flow: -59,669.2367260870; less fees 6,919.480564493683 = -66,588.7172905807.
- Derived cash: 933,411.2827094193; stated `account.cash`: 933,411.2827094197; delta -4e-10 (floating point).

## Gross, net and counts

- Gross: 138,610.76855482318 + 143,877.80101122064 = 282,488.56956604382; stated 282,488.5695660438; delta +2e-11.
- Net: 138,610.76855482318 - 143,877.80101122064 = -5,267.03245639746; stated -5,267.032456397457; delta -3e-12 (long AAPL, short GLD).
- `account.openPositions` 2 = `positions[]` length 2.
- `orders[]` 28 = `fills[]` 28; all 28 orders `status: filled`; every `fill.orderId` resolves to exactly one order; no duplicate or orphan fill.
- Net fills against gross: closing the two open positions would return 282,488.56956604382 of notional; no unsettled leg identified.

## Defect (non-numeric)

- All 28 fills carry `currency: "USD"` beside IDR `priceIdr` and IDR order notionals. The label is wrong; arithmetic uses `priceIdr`, so it creates no accounting break.
- Example: `fil_mwu2xtwj002` has currency USD, `priceIdr` 5,883,337.14 and 0.0008617789350357057 units = 5,070.136014965214, matching `ord_mwu2xtwj001.notionalIdr` exactly.

Verdict: RECONCILED — all bridges close within 4e-10 (floating-point rounding); sole defect is the USD label on IDR fills.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
