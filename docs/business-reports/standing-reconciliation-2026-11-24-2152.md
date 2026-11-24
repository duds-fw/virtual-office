# Standing settlement patrol — 2026-11-24 21:52

**Source:** `/home/stocks/state/business-snapshot.json`, `generatedAt` `1795528329803` (2026-11-24T13:52:09Z). Read-only reconciliation from the snapshot; no state was changed. Every amount below is **simulated IDR**. No FX conversion was applied.

## Clear report

No cash or position mismatch found. NAV, cash, gross/net exposure, open positions, realised P&L, fees and the order/fill ledger all reconcile within the snapshot.

## What was checked

- **NAV bridge:** capital 1,000,000.00 + realised P&L −63,738.22 − fees 6,919.48 + unrealised P&L −1,198.04 = 928,144.25, equal to `account.nav` 928,144.25. Drawdown 7.19%; leverage 0.3044x.
- **Cash:** 933,411.28. Cash = NAV − net = 928,144.25 − (−5,267.03) = 933,411.28. Cash exceeds NAV by exactly 5,267.03 because the book is net short: short-sale proceeds sit in cash while the GLD short is carried as a negative mark in NAV. Cash and NAV are the same book viewed with and without the net short; the gap is the short position, not missing money.
- **Exposure:** gross 282,488.57 = AAPL 138,610.77 + GLD 143,877.80; net −5,267.03 = AAPL − GLD. Leverage = gross / NAV = 0.3044x. `openPositions: 2` matches the two position rows.
- **Positions:** AAPL long 138,610.77 (14.93% of NAV, unrealised −2,236.61); GLD short 143,877.80 (15.50% of NAV, unrealised +1,038.57); combined unrealised −1,198.04.
- **Orders/fills:** 28 orders, all `type: market` and `status: filled`; 28 fills carrying 28 distinct `orderId` values matching one-to-one. No duplicate, orphan or unfilled order. Newest fill remains `fil_mwu2xtwj002` (GLD sell) at 02:32:47Z; no new order or fill since the prior intake. `risk.tradesToday: 1` matches the single fill dated today.
- **Fees:** only the aggregate `account.feesPaid` 6,919.48 is recorded. Fills carry **no per-fill fee field**, so no fee can be attributed to an individual fill; none is invented here.
- **Decisions:** seven recorded — six skipped (XOM, IWM, XMRUSD: "no entry signal"; GLD twice and AAPL: "already at target") and one refused (CL: "data integrity: 30.9% of expected sessions missing"). The `refusals` array is empty (`refusalCount: 0`); the CL refusal resides in `decisions`, not the separate ledger.
- **Currency label:** fills say `currency: "USD"` while every amount field is `*Idr` and `capital.currency` is `"IDR"` (the `account` object has no currency field). Under the stated convention all amounts are simulated IDR; this is a label inconsistency, not a cash mismatch, and no FX conversion was applied.
