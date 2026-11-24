# Standing Compliance Patrol — 2026-11-24 19:32

**Scope.** Inter-intake patrol of `state/business-snapshot.json` (generated 1795519929772). This is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.

**Account.** NAV 928,144.25 IDR; cash 933,411.28; gross 282,488.57; leverage 0.304; 2 positions (AAPL long 138,610.77; GLD short 143,877.80); drawdown 7.19%.

**Activity and orders.** No new order or fill since `fil_mwu2xtwj002` at 02:32:47Z; 28 orders / 28 fills. The newest order, `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR, 0.55% of then-NAV 929,950.67), is marked `reduceOnly: FALSE` under `riskApproval.measured`: it ADDS to the existing GLD short and is therefore risk-INCREASING, not risk-reducing. Its strategy `GLD-momentum-lookback30-threshold0` is promoted. Verified timing: `order.createdAt` 1795487567779 and fill `at` 1795487567779 are identical (0 ms gap); `riskApproval.checkedAt` 1795487567776 is 3 ms BEFORE both — a risk-check stamp, not a promotion.

**Exits and backing.** Risk-reducing exits are correctly flagged `reduceOnly: true` (e.g. `ord_mwk6t684001`). The sole historical unbacked opening is `ord_mwg5m68m001`, reason exactly `XOM-trend-fast30-slow40: target weight 1.00`; that strategy is `research`, never promoted, with zero entries in the promotions ledger; it was closed by reduceOnly exit `ord_mwk6t684001`. Two historical NVDA buys cited unpromoted `NVDA-mean_reversion-entry1-period20` and were closed by orphan exit `ord_mwe95qen001` — not new unbacked risk. Largest historical notional remains `ord_mw0eheuq001` at 152,374.02 IDR (15.51% of then-NAV 982,240.37), not `ord_mwe95qen001` (135,009.24 IDR, an NVDA orphan exit).

**Decisions.** Seven, each citing its cause: six skipped — no entry signal (XOM, IWM, XMRUSD), already at target (GLD twice, AAPL) — and one refused, CL, "data integrity: 30.9% of expected sessions missing". NVDA is untradable on data integrity (31.5% move beyond its 0.3 limit), but there is no NVDA position and no NVDA decision this intake.

**Hygiene and limits.** `refusals` / `refusalCount` are empty although decisions record a data-integrity refusal. `CL-mean_reversion-entry1-period10` is promoted on validation metrics while the desk refused it for 30.9% missing sessions; the risk engine blocks its orders, so no risk opens. Promotions is a rolling window capped at 50 whose freshest batch has FIVE entries — a stable total of 50 is not "no new promotions". The 5% daily-loss ceiling is NOT measurable from this snapshot (no current-day P&L or day-open NAV) and is not claimed clear.

**Result.** Nothing new worth escalating between intakes; the items above are standing records.
