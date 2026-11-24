# Standing settlement patrol — 2026-11-24 19:52

**Result: CLEAR — no cash or position mismatch found.** Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795521129755. Reconciled from the snapshot only. All amounts below are simulated IDR: `capital.currency` is IDR and every amount field is `*Idr`. Fills carry a `currency: "USD"` label, but no FX conversion was applied and this is not treated as a mismatch — `account` has no currency field, so the `*Idr` fields are the book amounts.

## What was checked

- **NAV bridge:** capital 1,000,000.00 + realised P&L −63,738.22 − fees 6,919.48 + unrealised −1,198.04 = **928,144.25**, equal to `account.nav` (928,144.2502530223). Unrealised is AAPL −2,236.61 plus GLD +1,038.57.
- **Exposure:** gross 282,488.57 = 138,610.77 (AAPL) + 143,877.80 (GLD); net −5,267.03 = AAPL − GLD. Leverage 0.3044x, drawdown 7.19%, 2 open positions — all inside the snapshot limits (2x leverage, 1x gross, 25% drawdown, 6 positions).
- **Positions:** AAPL long 0.02179094 units, 138,610.77 (14.93% NAV); GLD short 0.02370978 units, 143,877.80 (15.50% NAV). Both below the 20% single-position cap. `openPositions: 2` equals the two records; no phantom or unmatched position.
- **Cash vs NAV:** cash 933,411.28 exceeds NAV by 5,267.03, exactly the absolute net short (−5,267.03). Sale proceeds from the short sit in cash while the short leg is a negative mark-to-market. NAV = cash + net position value (933,411.28 − 5,267.03 = 928,144.25); fees are already embedded in realised P&L in the bridge and are not subtracted again. Cash above NAV is therefore the short book, not a surplus.
- **Orders/fills:** 28 orders, 28 fills, all `type: market` and `status: filled`. Each of the 28 `orderId` values appears exactly once across fills; fill IDs are distinct; symbol, side, units, price and timestamp agree on every pair. No orphan fill, duplicate fill or unfilled order.
- **Fees:** `feesPaid` 6,919.48 reconciles in the bridge. Fills carry **no per-fill fee field**, so no fee can be attributed to an individual order; no attribution is invented here.
- **Decisions:** seven — six skipped (XOM, IWM, XMRUSD "no entry signal"; GLD twice and AAPL "already at target") and one refused (CL, "data integrity: 30.9% of expected sessions missing"). `refusals` is empty and `refusalCount` is 0.
- **Since prior intake:** no new order or fill. Newest fill remains `fil_mwu2xtwj002` at 1795487567779 (02:32:47Z), the GLD sell; `risk.tradesToday: 1` is consistent with that single fill.

**Not measurable from the snapshot:** per-fill fee split, cash ledger entries behind `account.cash`, and fee accrual timing. Cash movement can only be verified at aggregate level.
