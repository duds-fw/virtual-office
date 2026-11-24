# Standing settlement patrol — 2026-11-24 21:12

**Clear report: no cash or position mismatch found.** All checks below are from the current snapshot only (`generatedAt` 1795525929797). Every amount in this book is **simulated IDR**.

## What was checked

- **NAV bridge:** capital 1,000,000 + realised P&L −63,738.22 − fees 6,919.48 + unrealised −1,198.04 = **928,144.25**, matching `account.nav` 928,144.25. Unrealised is the sum of AAPL −2,236.61 and GLD +1,038.57.
- **Exposure:** AAPL long 138,610.77 (14.93% NAV) plus GLD short 143,877.80 (15.50% NAV) gives gross **282,488.57** and net **−5,267.03**, matching `account.gross` and `account.net`. Leverage 0.3044x; drawdown 7.19%; `openPositions` 2 equals the two listed positions.
- **Cash relation:** cash 933,411.28 = NAV 928,144.25 − (−5,267.03) = NAV plus 5,267.03. The book is net short by 5,267.03, so short sale proceeds leave cash above NAV; there is no unexplained cash.
- **Orders and fills:** 28 orders, all `market` and all `filled`; 28 fills. Each filled order has exactly one distinct fill with matching `orderId`, symbol, side, units and price, and no fill lacks an order or is reused. Newest fill remains `fil_mwu2xtwj002` at 02:32:47Z. **No new order or fill occurred since the prior intake.**
- **Fees:** `account.feesPaid` is 6,919.48 and is included in the NAV bridge. Fills carry no fee field, so **per-fill fees are not recorded**; this report does not attribute fees to individual fills.
- **Decisions:** seven recorded — six skipped (three "no entry signal": XOM, IWM, XMRUSD; three "already at target": GLD twice, AAPL) and one refused (CL, "data integrity: 30.9% of expected sessions missing").
- **Currency label:** fills show `currency: "USD"` while all amount fields are `*Idr` and `capital.currency` is `"IDR"`; the `account` object has no currency field. This is a labelling inconsistency in the fill record, not a cash or position mismatch; no FX conversion was applied.
