# Standing settlement reconciliation — 2026-11-25 02:02

Source: `/home/stocks/state/business-snapshot.json` (2026-11-25, generatedAt 1795572129858). All amounts IDR, simulated book.

## NAV bridge
- capital 1,000,000.0000000000
- + realised P&L -63,738.22499143033
- - fees 6,919.480564493683
- + unrealised -1,198.0441910540907 (AAPL -2,236.6109531304432; GLD +1,038.5667620763525)
- computed NAV 928,144.2502530219 | stated 928,144.2502530223 | Δ +4.0e-10
- cross-check cash + net = 928,144.2502530222 | Δ 6e-11
- derived drawdown 0.0718557497469777 and leverage 0.3043584760548097 both equal stated.

## Cash bridge from fills
- sells (13) 1,700,035.5227603775 - buys (15) 1,759,704.7594864645 = flow -59,669.2367260870
- capital + flow - fees = 933,411.2827094193 | stated cash 933,411.2827094197 | Δ +4e-10
- open cash: GLD short +144,916.3677732970, AAPL long -140,847.3795079536 => +4,068.9882653434
- flow - open cash = -63,738.2249914304 = stated realised P&L (Δ 2e-11): no fee double-count.

## Gross / net vs positions
- AAPL long 0.02179093985297899 @ 6,360,935.76 = 138,610.76855482318
- GLD short 0.023709775007278763 @ 6,068,290.44 = 143,877.80101122064
- gross 282,488.56956604382 vs 282,488.5695660438 (Δ 2e-11)
- net 138,610.76855482318 - 143,877.80101122064 = -5,267.032456397460 vs -5,267.032456397457 (Δ 3e-12)
- GLD short cost 144,916.3677732970 - mark 143,877.8010112206 = 1,038.5667620763, matches its unrealised (Δ 2e-11).

## Counts
- positions array 2 vs account.openPositions 2 — match.
- orders 28 (all status filled) vs fills 28 — match; 1:1 by orderId, side, units, priceIdr; 13 sells / 15 buys both sides.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` while the price field is `priceIdr` (IDR; capital IDR, order `notionalIdr`). Labelling defect only: arithmetic above uses the IDR fields and reconciles; the tag misstates settlement currency and should read IDR. No numeric impact.

Verdict: RECONCILED — every numeric bridge closes within 4e-10; sole defect is the non-numeric USD label on IDR fills.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.
