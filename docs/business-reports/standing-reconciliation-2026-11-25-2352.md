# Standing settlement patrol — 2026-11-25 23:52

Source: `state/business-snapshot.json` (generatedAt 1795564329813). Simulated IDR book; all amounts IDR.

## NAV bridge
- Capital +1,000,000.0000000000
- Realised P&L −63,738.22499143033
- Fees paid −6,919.480564493683
- Unrealised P&L (2 positions) −1,198.0441910540907
- Derived NAV 928,144.2502530219; stated `account.nav` 928,144.2502530223
- Difference (stated − derived) +0.0000000004 (~4e-10): floating-point, not a break.

## Cash bridge from fills
- Sell proceeds (13 fills) +1,700,035.5227603775
- Buy cost (15 fills) −1,759,704.7594864645
- Net trade cash −59,669.2367260870; fees −6,919.480564493683
- Derived cash 933,411.2827094193; stated `account.cash` 933,411.2827094197
- Difference (stated − derived) +0.0000000004 (~4e-10): floating-point.

## Gross, net, positions
- |AAPL long| 138,610.76855482318 + |GLD short| 143,877.80101122064 = gross 282,488.56956604382; stated 282,488.5695660438 (Δ ~2e-11).
- Signed AAPL − GLD = net −5,267.03245639746; stated −5,267.032456397457 (Δ ~3e-12).
- `cash + net` = 928,144.2502530222 vs stated NAV 928,144.2502530223 (Δ ~6e-11).
- Position values = units × `priceIdr`; positions array 2, `account.openPositions` 2 — count matches.

## Fills vs orders
- Orders 28 (all `filled`), fills 28; 1:1 `orderId` linkage, no duplicate or orphan fill.
- Realised cross-check: closed round trips sum −63,738.22499143036 vs stated −63,738.22499143033 (Δ ~3e-14); final partial GLD reduction books 0 realised (cost marked at current price).

## Defect (labelling, non-numeric)
- All 28 fills carry `currency: "USD"` beside IDR-priced `priceIdr` (e.g. `fil_mwu2xtwj002` 5,883,337.14); capital, orders, positions and account totals are IDR. No FX conversion is applied or implied; arithmetic is unaffected, but the label is wrong.

RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
