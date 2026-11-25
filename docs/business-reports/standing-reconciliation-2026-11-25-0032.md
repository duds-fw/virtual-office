# Standing settlement patrol — 2026-11-25 00:32

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795566729845). All amounts IDR.

## NAV bridge
- capital 1,000,000.0000000000
- + realised P&L −63,738.2249914303
- − fees paid 6,919.4805644937
- + unrealised P&L −1,198.0441910541 (AAPL −2,236.6109531304; GLD +1,038.5667620764)
- = computed NAV 928,144.2502530219
- stated `account.nav` 928,144.2502530223; diff 4.0e-13 — floating-point, not a break.
- cross-check cash + net = 928,144.2502530222; diff 5.7e-14.

## Realised P&L rebuilt from fill pairs (average cost, fees excluded)
- GLD −4,262.2673495616; XLE −18,593.7419982913; IWM −1,950.9603628684
- XOM −22,252.0244150613; NVDA −22,760.5164802127; AAPL +6,081.2856145654
- sum −63,738.2249914299 vs stated −63,738.2249914303; diff 4.8e-13.

## Cash bridge from fills
- sell proceeds (13 fills) 1,700,035.5227603775
- buy cost (15 fills) −1,759,704.7594864645
- fees −6,919.4805644937
- + capital 1,000,000.0000000000 = computed cash 933,411.2827094193
- stated `account.cash` 933,411.2827094197; diff <1e-9 — floating-point, not a break.
- fee check: 0.2% × turnover 3,459,740.282246842 = 6,919.4805644937.

## Gross / net vs positions
- gross: AAPL long 138,610.7685548232 + GLD short abs 143,877.8010112206 = 282,488.5695660438; stated 282,488.5695660438, diff ~2e-11.
- net: 138,610.7685548232 − 143,877.8010112206 = −5,267.0324563975; stated −5,267.032456397457, diff ~3e-12.
- gross/nav = 0.3043584760548, stated leverage 0.3043584760548097.

## Counts
- positions array 2 vs `account.openPositions` 2; diff 0.
- orders 28 (all `status: filled`) vs fills 28; diff 0.
- 28 distinct `orderId` values, 1:1 with fills; no orphan or duplicate fill.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` beside IDR `priceIdr` (~1.1M–6.8M). Book currency is IDR (`capital.currency`, all `*Idr` fields). Labelling defect only; no effect on any numeric bridge above.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
