# Standing Settlement Reconciliation — 2026-11-24 19:32

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795519929772. All amounts below are simulated IDR. Scope: settlement and cash integrity between scheduled intakes.

**Clear report:** no cash or position mismatch found. NAV, cash, gross/net exposure, open positions, realised P&L, fees and the order/fill ledger are internally consistent.

## Checks recorded

- **Account:** NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48; openPositions 2.
- **Positions:** AAPL buy 0.02179093985297899 units, 138,610.77 (14.93% NAV), unrealised -2,236.61; GLD sell 0.023709775007278763 units, 143,877.80 (15.50% NAV), unrealised +1,038.57. Gross = 138,610.77 + 143,877.80 = 282,488.57; net = 138,610.77 - 143,877.80 = -5,267.03; both tie to the account. Gross/NAV = 0.3044x ties to leverage.
- **NAV bridge:** capital 1,000,000 + realised -63,738.22 - fees 6,919.48 + unrealised -1,198.04 (-2,236.61 + 1,038.57) = 928,144.25. Closes.
- **Cash vs NAV:** cash exceeds NAV by 5,267.03, exactly the net short. The GLD short sale puts proceeds into cash without a long asset on the other side; NAV carries the position at mark including its unrealised P&L. Cash - NAV = -net = 5,267.03 is therefore the expected signed relationship here, not a discrepancy.
- **Orders/fills:** 28 orders, all status filled, all type market; 28 fills carrying 28 distinct orderId values, one matching fill per order. Fill units and priceIdr agree with the order on every pair. No duplicate, orphan or missing fill.
- **Change since prior intake:** newest fill remains fil_mwu2xtwj002 at 1795487567779 (02:32:47Z). No new order or fill.
- **Fees:** only aggregate feesPaid 6,919.48 is present. Per-fill fees are not recorded in this snapshot, so no per-fill fee attribution is claimed.
- **Decisions:** seven — six skipped (three "no entry signal": XOM, IWM, XMRUSD; three "already at target": GLD twice, AAPL) and one refused (CL, "data integrity: 30.9% of expected sessions missing"). Separately, refusals[] is empty and refusalCount 0; noted as an observation, not a settlement mismatch.
- **Currency label:** fills say `"currency": "USD"` while every amount is `*Idr` and `capital.currency` is `"IDR"` (the account object has no currency field). Treated as a label inconsistency only: all amounts are simulated IDR, no FX conversion applied, not a mismatch.

Not measurable from this snapshot: per-fill fee allocation, and any settlement event after generatedAt.
