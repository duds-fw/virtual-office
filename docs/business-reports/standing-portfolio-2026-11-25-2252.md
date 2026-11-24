# Standing portfolio patrol — 2026-11-25 22:52

Sources: `state/business-snapshot.json`, `state/business-market.json` (date 2026-11-25). Simulated IDR book.

## Book
- Start capital: 1,000,000 IDR.
- NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03; leverage 0.3044.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 7.19%; 2 open positions; trades today 0.
- NAV is 71,855.75 below start capital. Gross exposure is 30.44% of NAV.

## Exposure by family and open positions
- Equities: AAPL buy 138,610.77 = 14.93% of NAV; unrealised -2,236.61.
- ETFs: GLD sell 143,877.80 = 15.50% of NAV; unrealised +1,038.57.
- Latest desk decisions for both symbols: "skipped", reason "already at target".

## Risk (one)
- Data integrity: NVDA is `tradable: false`; a 31.48% one-day move on 2026-11-23 breaches the 30% `maxMovePct` cap (0.30). Last 165.05, ret20d -23.59%.

## Opportunity (research only — not a trade)
- XLK: ret1d +8.97%, ret20d -12.85%, last 162.38; `tradable: true`, max move 8.97% vs 30% cap. No XLK position or strategy in the snapshot. Study only; no order.

## Failures, reported honestly
- Realised loss -63,738.22 and fees 6,919.48 in a book below start capital; drawdown 7.19% against the 25% cap.
- CL is `tradable: false`: 51 missing sessions (30.9%), longest hole 3. GC has 0 bars, "no cached series".
- Desk decision for the CL strategy is "refused" for data integrity (30.9% sessions missing); `refusals` is empty (count 0).
- Four strategies keep `validation.result: "pass"` alongside a nested `validation.refused` entry. Example: XLE-trend-fast10-slow20, refused 2026-11-24T22:52:09.527Z for "out-of-sample sharpe -0.75 is below 0.5", with `demotedAt` 1794261521858.

## Action inside the mandate
- Hold the two positions at target; place no order this tick. Keep NVDA and CL out of entry consideration while their instruments fail data checks; continue read-only observation.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
