# Standing settlement patrol — 2026-11-24 19:12

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt 1795518729773` only. All amounts are simulated IDR.

**Result: CLEAR — no cash or position mismatch.** NAV, cash, gross/net exposure, open positions, realised P&L and fees reconcile exactly.

**Recorded figures.** NAV 928,144.25; cash 933,411.28; gross 282,488.57; net −5,267.03; leverage 0.3044x; drawdown 7.19%; 2 open positions; realised P&L −63,738.22; fees 6,919.48; capital 1,000,000. AAPL long 138,610.77 (14.93% of NAV, unrealised −2,236.61); GLD short 143,877.80 (15.50% of NAV, unrealised +1,038.57).

**Tie-outs.** Gross = 138,610.77 + 143,877.80; net = 138,610.77 − 143,877.80 = −5,267.03 — both match `account`. NAV bridge: 1,000,000 − 63,738.22 realised − 6,919.48 fees + (−1,198.04 unrealised) = 928,144.25. Unrealised is AAPL −2,236.61 plus GLD +1,038.57. Cash 933,411.28 = NAV + 5,267.03: the book is net short (GLD short exceeds the AAPL long), so short-sale proceeds sit in cash with no offsetting long asset deducted. Cash above NAV is therefore expected, not a discrepancy.

**Orders and fills.** 28 orders / 28 fills; every order is `type: market`, `status: filled`. Each fill carries a distinct `orderId` matching exactly one order; no duplicate fill IDs, orphan fills or unmatched orders, and units and priceIdr agree pairwise on every matched pair. Newest fill is still `fil_mwu2xtwj002` at 02:32:47Z (order `ord_mwu2xtwj001`, same timestamp). No new order and no new fill since the prior intake.

**Decisions.** Seven, as recorded: three skipped "no entry signal" (XOM, IWM, XMRUSD), three skipped "already at target" (GLD twice, AAPL), one refused — CL, "data integrity: 30.9% of expected sessions missing". The separate refusals ledger is empty (`refusalCount` 0); this is not a cash or position discrepancy.

**Fees.** Only the aggregate `feesPaid` 6,919.48 is recorded. Fills carry no per-fill fee field, so no fee can be attributed to an individual fill; none is invented here.

**Currency.** Fills are labelled `currency: "USD"` while every amount field is `*Idr` and `capital.currency` is `"IDR"` (`account` has no currency field). Standing convention: treat all amounts as simulated IDR, apply no FX conversion; this label inconsistency is not counted as a mismatch.

**Checks recorded.** Account NAV/cash/gross/net/leverage/drawdown; position values, sides and unrealised P&L; NAV bridge; cash-to-NAV identity; one-to-one order↔fill mapping with pairwise units/price; newest-fill watermark; decisions and reasons; fee-field availability; currency convention; risk limits (all within ceilings: 30.44% gross, 0.3044x leverage, 7.19% drawdown, 2 positions, largest 15.50%; `killSwitch` false).

**Not measurable.** The snapshot has no intraperiod cash ledger and no per-fill fees, so settlement timing between intakes and per-fill fee attribution cannot be tested — only end-state reconciliation.
