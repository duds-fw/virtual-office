# Standing reconciliation — 2026-11-25 10:32

Source: `state/business-snapshot.json`, generatedAt 1795602729887. All figures IDR; components independently recomputed.

## NAV bridge
- Capital: 1,000,000.000000000
- Realised P&L: -63,738.224991430
- Fees paid: -6,919.480564494
- Unrealised P&L: +4,053.890964257 (AAPL -201.200541669; GLD +4,255.091505926)
- Capital + realised − fees + unrealised = 933,396.185408333 vs `account.nav` 933,396.1854083331; diff -3.8e-10 (float).

## Cash bridge (28 fills: 13 sells / 15 buys)
- Sell proceeds: 1,700,035.522760377
- Buy cost: -1,759,704.759486465
- Fees: -6,919.480564494
- Net flow: -66,588.717290581; capital + flow = 933,411.282709419 vs `account.cash` 933,411.2827094197; diff -4.0e-10 (float).
- Each fill `units × priceIdr` equals its order `notionalIdr`; no numeric mismatch.

## Positions
- Gross from positions: 140,646.178966284 (AAPL) + 140,661.276267371 (GLD) = 281,307.455233655 vs stated 281,307.4552336553; diff -4e-11.
- Net from signed positions: +140,646.178966284 − 140,661.276267371 = -15.097301086620 vs stated -15.097301086614607; diff -5e-12.
- `account.nav − account.cash` = -15.0973010866 = net (independent tie-out).
- `account.openPositions` 2 = positions array length 2; diff 0.

## Fills vs orders
- Orders 28 = fills 28; diff 0. All 28 fill `orderId`s map 1:1 to orders; all statuses `filled`.
- 13 sell / 15 buy fills match 13 sell / 15 buy orders.

## Defect (non-numeric)
- All 28 fills carry `currency: "USD"` beside `priceIdr` prices in an IDR book. Labelling defect only: no FX conversion or numeric effect; the bridges above close on the IDR values.

## Verdict
RECONCILED — every difference is ≤4e-10 floating-point residue; sole defect is the USD label on IDR fills.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
