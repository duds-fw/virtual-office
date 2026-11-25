# Standing reconciliation — 2026-11-25 00:52

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795567929844). All amounts IDR.

## NAV bridge
- capital +1,000,000.000000000
- realised P&L −63,738.22499143033
- fees −6,919.480564493683
- unrealised P&L −1,198.0441910540907 (AAPL −2,236.6109531304432; GLD +1,038.5667620763525)
- computed NAV = 1,000,000 − 63,738.22499143033 − 6,919.480564493683 − 1,198.0441910540907 = 928,144.2502530219
- stated account.nav = 928,144.2502530223; difference +4.5e-10 (floating point)

## Cash bridge from fills (notional = fill units × priceIdr)
- sell proceeds, 13 fills = 1,700,035.5227603775
- buy cost, 15 fills = 1,759,704.7594864645
- net trade cash = −59,669.2367260870
- fees = 6,919.480564493683; also 0.002 × 3,459,740.282246842 total traded notional = 6,919.480564493684 (diff 1e-12)
- computed cash = 1,000,000 − 59,669.2367260870 − 6,919.480564493683 = 933,411.2827094192
- stated account.cash = 933,411.2827094197; difference +5.4e-10 (floating point)

## Gross, net and positions
- gross = 138,610.76855482318 (AAPL long) + 143,877.80101122064 (GLD short) = 282,488.5695660438; stated 282,488.5695660438; diff ~2e-11
- net = +138,610.76855482318 − 143,877.80101122064 = −5,267.032456397457; stated −5,267.032456397457; diff 0
- each position value = units × priceIdr: AAPL 0.02179093985297899 × 6,360,935.76; GLD 0.023709775007278763 × 6,068,290.44
- account.openPositions 2 = positions array length 2; diff 0
- cash + net = 928,144.2502530222 vs stated nav 928,144.2502530223; diff ~1e-10
- leverage = gross / nav = 0.3043584760548097; drawdown = (capital − nav) / capital = 0.0718557497469777; both match stated

## Orders and fills
- orders 28, all status "filled"; fills 28; 28 distinct orderId values, one fill per order; unmatched 0
- fill units and priceIdr match the corresponding order on all 28 pairs
- labelling defect: every fill carries `currency: "USD"` while its `priceIdr` and all capital/account values are IDR; non-numeric only, arithmetic used priceIdr with no FX conversion

Verdict: RECONCILED — all bridges tie within 1e-9; sole defect is the USD label on IDR fills.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
