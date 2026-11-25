# Standing reconciliation — 2026-11-25 03:02 (task_i6kpb6)

Source: `/home/stocks/state/business-snapshot.json`, read-only, generatedAt 1795575729845. All amounts IDR. Differences ≤1e-9 are floating-point, not breaks.

## NAV bridge
- capital 1,000,000.000000000
- realised P&L −63,738.224991430 (`account.realizedPnl`, used as stated)
- fees −6,919.480564494 (`account.feesPaid`)
- unrealised P&L −1,198.044191054 (AAPL −2,236.610953130; GLD +1,038.566762076)
- computed NAV = 1,000,000 − 63,738.224991430 − 6,919.480564494 − 1,198.044191054 = 928,144.2502530219
- stated `account.nav` 928,144.2502530223; diff +4e-10.
- cross-check: cash + net = 928,144.2502530222 (diff 6e-14); (1,000,000 − nav)/1,000,000 = 0.0718557497469777 = stated `drawdownPct`.

## Cash bridge from fills
- 13 sells, Σ(units × priceIdr) = 1,700,035.522760377
- 15 buys, Σ(units × priceIdr) = 1,759,704.759486465
- trade cash flow = sells − buys = −59,669.236726087
- minus fees 6,919.480564494 → −66,588.717290581
- computed cash = capital + trade cash flow − fees = 933,411.2827094193
- stated `account.cash` 933,411.2827094197; diff +4e-10.
- fill notionals equal `order.notionalIdr` within 1e-9, including the four seeded 150,000 orders.

## Gross / net / positions
- gross = |AAPL| 138,610.768554823 + |GLD| 143,877.801011221 = 282,488.5695660438; stated 282,488.5695660438; diff ~0 (2e-14).
- net = long 138,610.768554823 − short 143,877.801011221 = −5,267.03245639746; stated −5,267.032456397457; diff 3e-12.
- leverage = gross/nav = 0.30435847605481 = stated 0.3043584760548097.
- `account.openPositions` 2 = `positions.length` 2 (AAPL buy, GLD sell).
- fill net units: AAPL +0.021790939852979, GLD −0.023709775007279, other symbols 0; matches position units within 1e-17.

## Counts and labels
- `fills.length` 28 = `orders.length` 28; every order `status: filled`; 28 distinct `fill.orderId` map 1:1 to orders, no duplicates or orphans.
- Defect: all 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` and IDR account fields. Non-numeric labelling defect: no arithmetic impact, misleading currency metadata.

Verdict: RECONCILED — every numeric bridge within 1e-9; one non-numeric USD label defect recorded.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
