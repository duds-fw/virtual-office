# Standing reconciliation — 2026-11-25 23:22

Source: /home/stocks/state/business-snapshot.json (generatedAt 1795562529834). All amounts IDR.

## NAV bridge
- capital 1,000,000.000000
- realised −63,738.224991
- fees −6,919.480564
- unrealised −1,198.044191 (AAPL −2,236.610953, GLD +1,038.566762)
- computed 928,144.2502530219 vs stated nav 928,144.2502530223; Δ ≈ 4e-10 (float).
- cross-check cash 933,411.2827094197 + net −5,267.032456397457 = 928,144.2502530222; Δ ≈ 6e-14.

## Cash bridge from fills
- sells (13) 1,700,035.522760; buys (15) −1,759,704.759486; net −59,669.236726.
- fees −6,919.480564 → computed cash 933,411.2827094193.
- stated cash 933,411.2827094197; Δ ≈ 4e-10 (float).
- realised − fill-flow = −4,068.988265 = AAPL long cost 140,847.379508 − GLD short proceeds 144,916.367773; open-basis timing, not a break.
- realised recomputed from 6 round-trips −63,738.22499143037; Δ ≈ 4e-14.

## Gross / net / counts
- gross 138,610.768555 + 143,877.801011 = 282,488.5695660438; stated same; Δ ≈ 2e-11.
- net +138,610.768555 − 143,877.801011 = −5,267.032456397457; stated same; Δ 0.
- openPositions 2 = positions.length 2.
- orders 28 (all filled) = fills 28; 1:1 by orderId; fill at = order createdAt throughout.

## Defect (non-numeric)
- All 28 fills say currency "USD" while priceIdr, capital, orders and account are IDR. Label only; no arithmetic impact.

## Verdict
RECONCILED — every numeric bridge closes within 4e-10; the USD label is the only defect.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
