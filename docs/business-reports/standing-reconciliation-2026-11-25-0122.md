# Standing reconciliation — 2026-11-25 01:22

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795569729853). All amounts IDR; differences at ~1e-9 are floating-point, not breaks.

## NAV bridge

| Component | Value (IDR) |
|---|---|
| Capital | 1,000,000.000000000000 |
| Realised P&L | -63,738.224991430330 |
| Fees paid | -6,919.480564493683 |
| Unrealised P&L (AAPL -2,236.610953130443; GLD +1,038.566762076353) | -1,198.044191054091 |
| Computed: capital + realised − fees + unrealised | 928,144.250253021896 |
| Stated `account.nav` | 928,144.250253022300 |
| Difference (stated − computed) | +0.000000000000404 (~4e-10, FP) |

## Cash bridge from fills

| Component | Value (IDR) |
|---|---|
| Sell proceeds, 13 sells | 1,700,035.522760377514 |
| Buy cost, 15 buys | -1,759,704.759486464530 |
| Fees paid | -6,919.480564493683 |
| Computed: capital + proceeds − cost − fees | 933,411.282709419302 |
| Stated `account.cash` | 933,411.282709419700 |
| Difference (stated − computed) | +0.000000000000398 (~4e-10, FP) |

Net fill cash flow -59,669.236726087 differs from stated realised P&L -63,738.224991430 by 4,068.988265343; realised P&L is not derived from fill cash flow, so this is outside the cash bridge.

## Gross and net vs positions

- Gross: AAPL 138,610.76855482318 + GLD 143,877.80101122064 = 282,488.56956604382; stated `gross` 282,488.5695660438; Δ ≈ 2e-11 (FP).
- Net: long AAPL +138,610.76855482318 − short GLD 143,877.80101122064 = -5,267.03245639746; stated `net` -5,267.032456397457; Δ ≈ 3e-12 (FP).
- `net` is signed position exposure, not NAV; it also equals stated `nav − cash` (-5,267.032456397457).

## Counts

- `account.openPositions` 2 = `positions` length 2 (AAPL buy, GLD sell).
- Fills 28 = orders 28; all orders `status: "filled"`, each fill `orderId` maps 1:1 to one distinct order; no orphan or duplicate fills.

## Non-numeric defect

- All 28 fills carry `currency: "USD"` beside IDR `priceIdr`; capital and the whole book are IDR. Labelling defect only — arithmetic uses the IDR price fields and reconciles; no numeric break.

Verdict: RECONCILED.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
