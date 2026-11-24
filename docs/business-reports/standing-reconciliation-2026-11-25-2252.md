# Standing reconciliation — 2026-11-25 22:52

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795560729799). All amounts IDR. Deltas = derived − stated.

## NAV bridge

- Capital: 1,000,000 (`capital.currency` IDR).
- + realised P&L: −63,738.22499143033
- − fees paid: −6,919.480564493683
- + unrealised: AAPL −2,236.6109531304432; GLD +1,038.5667620763525; sum = −1,198.0441910540907
- Derived NAV = 1,000,000 − 63,738.22499143033 − 6,919.480564493683 − 1,198.0441910540907 = 928,144.2502530219
- Stated `account.nav` = 928,144.2502530223; Δ = −4.1e-10 (floating-point, not a break).

## Cash bridge from fills

- Sell proceeds (13 fills) = 1,700,035.5227603766; buy cost (15 fills) = 1,759,704.7594864644
- Net fill flow = −59,669.2367260878; − fees 6,919.480564493683 = −66,588.7172905815
- + capital 1,000,000 → derived cash = 933,411.2827094185
- Stated `account.cash` = 933,411.2827094197; Δ ≈ −1.2e-9 (28-term float accumulation, not a break).
- Fees are stated once in `account.feesPaid`; fills carry no per-fill fee field, so no independent fee re-derivation is possible.

## Gross / net vs positions

- Σ|valueIdr| = 138,610.76855482318 (AAPL) + 143,877.80101122064 (GLD) = 282,488.56956604382
- Stated `account.gross` = 282,488.5695660438; Δ = +2.9e-11.
- Σ signed (buy +, sell −) = 138,610.76855482318 − 143,877.80101122064 = −5,267.03245639746
- Stated `account.net` = −5,267.032456397457; Δ = −3e-12.
- Cross-check: cash + net = 928,144.2502530222 vs stated nav 928,144.2502530223 (Δ ≈ −6e-11); gross/nav = 0.3043584760548097, matches stated leverage.

## Counts and linkage

- `account.openPositions` = 2; `positions` array length = 2; Δ = 0.
- `orders` = 28, `fills` = 28; Δ = 0. All 28 fills reference an existing orderId; all 28 orders are `status: filled` (1:1), no orphan or duplicate fill.

## Data-quality defect (non-numeric)

- All 28 fills carry `"currency": "USD"` beside an IDR-denominated `priceIdr`, while `capital.currency` is `"IDR"`. Mislabel only: arithmetic used `units × priceIdr`, so no numeric break; any consumer trusting `currency` would misstate the book.

## Verdict

RECONCILED — every bridge closes within ~1e-9; only defect is the fills' currency label.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
