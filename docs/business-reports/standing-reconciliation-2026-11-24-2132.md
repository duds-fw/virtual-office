# Standing reconciliation — 2026-11-24 21:32 patrol

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795527129802 (2026-11-24T13:32:09.802Z). All amounts below are simulated IDR. No FX conversion is applied: fills carry a `currency: "USD"` label, but every amount field is `*Idr`, the book currency is `capital.currency: "IDR"`, and `account` has no currency field. That label inconsistency is not a settlement or cash mismatch.

**Clear report: no cash or position mismatch found; no new order or fill since the prior intake.**

Checked: NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees paid 6,919.48; `openPositions` 2.

NAV bridge: capital 1,000,000 + realised -63,738.22 - fees 6,919.48 + unrealised -1,198.04 = 928,144.25. The unrealised leg is the sum of the two positions: -2,236.61 (AAPL) + 1,038.57 (GLD) = -1,198.04. Cash reconciles as NAV + 5,267.03 = 933,411.28; equivalently NAV = cash + net (-5,267.03). Cash exceeds NAV because the GLD short's proceeds are held as cash while the short's negative mark is in NAV — the excess is exactly the absolute net short, not an unexplained balance.

Positions: AAPL long 138,610.77 (14.93% of NAV, unrealised -2,236.61); GLD short 143,877.80 (15.50%, unrealised +1,038.57). Gross = 138,610.77 + 143,877.80; net = 138,610.77 - 143,877.80. Both agree with the account figures.

Orders and fills: 28 orders / 28 fills, all `type: market`, all `status: filled`. Every fill has a distinct `orderId` matching exactly one order, and every order is matched once — no orphan, duplicate, or partial fill. The newest fill remains `fil_mwu2xtwj002` at 02:32:47Z for `ord_mwu2xtwj001`; no newer order or fill exists.

Fees: only the aggregate `account.feesPaid` of 6,919.48 is recorded. The snapshot carries no per-fill or per-order fee field, so no fee is attributed to an individual fill.

Decisions: seven total. Six skipped — three "no entry signal" (XOM, IWM, XMRUSD) and three "already at target" (GLD twice, AAPL) — and one refused — CL, "data integrity: 30.9% of expected sessions missing". The separate top-level `refusals` array is empty (`refusalCount: 0`); the CL refusal is recorded inside `decisions`.

Not measurable from this snapshot: settlement dates, broker statements, and any cash movement between scheduled intakes.
