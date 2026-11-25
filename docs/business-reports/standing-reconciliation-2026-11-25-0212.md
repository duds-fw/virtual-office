# Standing settlement patrol — 2026-11-25 02:12

Source: /home/stocks/state/business-snapshot.json (generatedAt 1795572729842). Amounts IDR. FP tolerance |Δ|<1e-9.

## NAV bridge
capital 1,000,000.000000000000
realised −63,738.224991430330
fees paid −6,919.480564493683
unrealised −1,198.044191054091 (AAPL −2,236.610953130443; GLD +1,038.566762076353)
computed 928,144.250253021896 | stated nav 928,144.250253022300 | Δ +4.04e-13

## Cash bridge (28 fills; fill units×priceIdr agrees with order notionalIdr)
sells 1,700,035.522760377514 (13) − buys 1,759,704.759486464530 (15) − fees 6,919.480564493683
+ capital 1,000,000.000000000000 → 933,411.282709419302
stated cash 933,411.282709419700 | Δ +3.98e-13

## Positions
gross: AAPL 138,610.768554823182 + GLD 143,877.801011220640 = 282,488.569566043822
stated gross 282,488.569566043800 | Δ −2e-14
net: long 138,610.768554823182 − short 143,877.801011220640 = −5,267.032456397460
stated net −5,267.032456397457 | Δ 3e-15; nav−cash −5,267.032456397402 | Δ 5.5e-14
openPositions 2 vs positions[] 2 | Δ 0

## Fills vs orders
28 vs 28 | Δ 0; all status filled, orderIds 1:1, no orphan or duplicate fill.
Open basis: AAPL buy cost 140,847.379507953620; GLD short proceeds 144,916.367773296974; +4,068.988265343354 matches cash−capital−realised+fees.

## Non-numeric defect
All 28 fills carry currency "USD" beside IDR priceIdr. Capital, notionals and account are IDR. Wrong label, no FX applied; arithmetic unaffected.

Verdict: RECONCILED — max |Δ| 4.1e-13 (<1e-9); all counts agree; one labelling defect only.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
