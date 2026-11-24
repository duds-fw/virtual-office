# Standing settlement patrol — 2026-11-24 20:12

**Clear report.** No cash or position mismatch was found. Source: `state/business-snapshot.json`, `generatedAt 1795522329776`. All amounts below are simulated IDR.

## What was checked

**Account.** NAV 928,144.25; cash 933,411.28; gross 282,488.57; net −5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L −63,738.22; fees paid 6,919.48; open positions 2.

**NAV bridge.** Capital 1,000,000 + realised −63,738.22 − fees 6,919.48 + unrealised −1,198.04 = 928,144.25. The unrealised figure is the sum of the two position legs: AAPL −2,236.61 and GLD +1,038.57. The bridge closes to the reported NAV.

**Cash versus NAV.** Cash 933,411.28 = NAV 928,144.25 + 5,267.03, exactly the absolute value of the net short. The book is long AAPL 138,610.77 (14.93% of NAV) and short GLD 143,877.80 (15.50% of NAV): gross 282,488.57, net −5,267.03. Short sale proceeds sit in cash while the short leg is carried as a negative position, so cash exceeds NAV by the net short amount. This is the expected identity here, not a discrepancy; leverage stays at 0.3044x.

**Orders and fills.** 28 filled orders, 28 fills, all orders `type: market`. Every fill carries a distinct `orderId` matching exactly one filled order; every order ID appears exactly once, with no duplicate, orphan or unfilled order. Newest fill remains `fil_mwu2xtwj002` at 02:32:47Z (`ord_mwu2xtwj001`, GLD sell). No new order and no new fill occurred since the prior intake.

**Fees.** 6,919.48 is recorded at account level only. Fills carry no fee field, so no per-fill fee attribution can be asserted; none is invented here.

**Decisions.** Seven: six skipped — "no entry signal" (XOM, IWM, XMRUSD) and "already at target" (GLD twice, AAPL) — and one refused — CL, "data integrity: 30.9% of expected sessions missing".

**Currency label.** Fills are tagged `currency: "USD"` while every amount field is `*Idr` and `capital.currency` is `IDR` (`account` has no currency field). All amounts are treated as simulated IDR with no FX conversion; this label is not counted as a mismatch, but it remains a data-quality note for the intake owner.
