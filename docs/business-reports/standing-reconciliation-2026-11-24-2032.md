# Standing Reconciliation — 2026-11-24 20:32 patrol

**CLEAR.** No cash or position mismatch found. Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795523529757 (2026-11-24T12:32:09Z). All amounts below are **simulated IDR**; no FX conversion was applied.

## Change since prior intake
None. The newest order remains `ord_mwu2xtwj001` (GLD sell, `createdAt` 1795487567779) and the newest fill remains `fil_mwu2xtwj002` at 02:32:47Z. No new order or fill appeared between scheduled intakes; counts are unchanged at 28 orders / 28 fills.

## NAV, cash and exposure
NAV 928,144.25; cash 933,411.28; gross 282,488.57; net −5,267.03; leverage 0.3044x; drawdown 7.19%. `openPositions` is 2, matching the two position records: AAPL long 138,610.77 (14.93% of NAV, unrealised −2,236.61) and GLD short 143,877.80 (15.50% of NAV, unrealised +1,038.57). Gross = 138,610.77 + 143,877.80 = 282,488.57 and net = 138,610.77 − 143,877.80 = −5,267.03: both tie to the account fields exactly. Exposure, position count and drawdown remain inside configured risk limits.

NAV bridge: capital 1,000,000 + realised P&L −63,738.22 − fees 6,919.48 + unrealised −1,198.04 = 928,144.25. Cash exceeds NAV by exactly 5,267.03, i.e. minus the net exposure. With a net short, sold units credit cash without an equal-value long asset being carried, so cash sits above NAV by the short's mark — the sign and size are consistent, not unexplained cash.

## Fills and fees
All 28 orders are `type: market`. The 28 fills have 28 distinct IDs and 28 distinct `orderId` references — a complete 1:1 match, with symbol, side, units and price agreeing on every pair. No orphan fill, duplicate attribution or unfilled order. Aggregate fees paid of 6,919.48 reconcile in the NAV bridge. Neither fills nor orders carry a per-fill fee field: **per-fill fees are not recorded**, so no fee attribution is invented here.

## Labels and decisions
Fills carry `currency: "USD"` while every amount field is `*Idr` and `capital.currency` is `"IDR"` (the `account` object has no currency field). Treated as simulated IDR throughout — explicitly not a mismatch. `refusals` is empty and `refusalCount` is 0. Seven decisions are recorded: six skipped — XOM, IWM, XMRUSD ("no entry signal") and GLD twice plus AAPL ("already at target") — and one refused — CL ("data integrity: 30.9% of expected sessions missing").
