# Standing Compliance Patrol — 2026-11-24 21:32 (inter-intake)

**Finding:** No new order or fill since `fil_mwu2xtwj002` at 02:32:47Z; 28 orders / 28 fills. Nothing needs desk action.

**Checked (current snapshot only):** NAV 928,144.25 IDR, cash 933,411.28, gross 282,488.57, leverage 30.44%, drawdown 7.19%, two positions (AAPL long 138,610.77; GLD short 143,877.80), risk limits, all orders/fills, seven decisions, promotions ledger, 16 strategies (9 research, 7 promoted), refusals.

**Orders / risk marking.** The newest order `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR) has `reduceOnly: false` under `riskApproval.measured`: it ADDS to the existing GLD short and is therefore risk-INCREASING, not a risk-reducing exit. It is backed by promoted `GLD-momentum-lookback30-threshold0`. Exact timing: `createdAt` 1795487567779 equals its fill `at` 1795487567779 (0 ms gap); `riskApproval.checkedAt` 1795487567776 is 3 ms BEFORE both — a risk-check stamp, not a promotion. Historical risk-reducing exits carry `reduceOnly: true`. Largest historical order: `ord_mw0eheuq001`, 152,374.02 IDR (15.51% of then-NAV 982,240.37), a reduceOnly exit; `ord_mwe95qen001` is a separate NVDA orphan exit (135,009.24 IDR).

**Promotion backing.** The sole historical unbacked opening is `ord_mwg5m68m001`, reason exactly `XOM-trend-fast30-slow40: target weight 1.00`; that strategy is `research`, never promoted, and the promotions ledger has zero fast30-slow40 entries (`checkedAt` is not a promotion). ReduceOnly exit `ord_mwk6t684001` closed it. No order opened risk without a promoted strategy.

**Decisions.** All seven cite causes: three "no entry signal" (XOM, IWM, XMRUSD), three "already at target" (GLD twice, AAPL), one refused — CL, "data integrity: 30.9% of expected sessions missing". NVDA is untradable on data integrity (31.5% move beyond its 0.3 limit) but has no position and no decision this intake; its two historical buys cited unpromoted `NVDA-mean_reversion-entry1-period20` and were closed by an orphan exit. Two NVDA candidates (entry2-5-period30, entry1-5-period5) sit in the shortlist but pass no checks. The 5% daily-loss ceiling is not measurable from this snapshot (no current-day P&L or day-open NAV) — not claimed clear.

**Standing record hygiene.** `refusals` is empty / `refusalCount` 0 despite the CL refusal in decisions. `CL-mean_reversion-entry1-period10` stays promoted on validation metrics while the desk refused it for 30.9% missing sessions; the risk engine blocks its orders, so no risk opens. Promotions is a rolling window capped at 50 and the freshest batch has five entries — a stable total of 50 is not "no new promotions".

**Status.** This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.
