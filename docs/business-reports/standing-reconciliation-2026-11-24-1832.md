# Standing settlement patrol — 2026-11-24 18:32

**Clear:** No cash or position mismatch. All amounts are simulated IDR.

Source read: `/home/stocks/state/business-snapshot.json` only (date 2026-11-24, `generatedAt` 1795516329849 = 10:32:09.849Z). Checked account NAV/cash/gross/net/leverage/drawdown, open positions, realised P&L, fees, all orders and fills, decisions, refusals and currency labels.

NAV bridge: capital 1,000,000.00 + realised P&L -63,738.22 - fees 6,919.48 + unrealised -1,198.04 = 928,144.25. Unrealised is AAPL -2,236.61 plus GLD +1,038.57. Drawdown 7.19%; leverage 0.3044x (gross/NAV).

Exposure: AAPL long 138,610.77 (14.93% NAV), GLD short 143,877.80 (15.50% NAV). Gross = 282,488.57; net = -5,267.03. `openPositions` = 2, matching the two position rows.

Cash: 933,411.28 = NAV 928,144.25 + 5,267.03; equivalently cash + net exposure = NAV. Cash exceeds NAV because the book is net short by 5,267.03: short sale proceeds sit in cash while the short leg is a negative marked-to-market exposure. NAV includes that negative exposure; cash does not net it away. No cash gap.

Settlement matching: 28 orders, all `type: "market"` and status filled; 28 fills, 28 distinct fill IDs and 28 distinct `orderId` values. Every order has exactly one fill with matching symbol, side, units, `priceIdr` and timestamp — no duplicate, orphan or missing fill. Newest fill remains `fil_mwu2xtwj002` for `ord_mwu2xtwj001` (GLD sell) at 02:32:47Z; no new order or fill since the prior intake.

Fees: only the aggregate `feesPaid` 6,919.48 is recorded. Fills carry no fee field and there is no fee ledger, so no per-fill fee can be attributed; none is invented here.

Currency: fills are labelled `currency: "USD"`, but every amount field is `*Idr` and `capital.currency` is `"IDR"` (`account` has no currency field). All amounts are treated as simulated IDR with no FX conversion; this label inconsistency is not a settlement mismatch.

Decisions: seven — six skipped (XOM, IWM, XMRUSD: "no entry signal"; GLD twice and AAPL: "already at target") and one refused (CL: "data integrity: 30.9% of expected sessions missing"). Top-level `refusals` is empty and `refusalCount` is 0; the CL refusal is recorded only in `decisions`.
