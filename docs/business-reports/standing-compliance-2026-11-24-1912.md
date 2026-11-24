# Standing Compliance Patrol — 2026-11-24 19:12

**Entity.** This office is an AI research and simulated-trading organisation — not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.

**Checked.** Snapshot generatedAt 1795518729773: NAV 928,144.25 IDR, cash 933,411.28, two positions (AAPL long, GLD short), kill switch off. Reviewed the account, all 28 orders, 28 fills, refusals, seven decisions, promotions and strategies. No new order or fill since fil_mwu2xtwj002 at 02:32:47Z.

**Notable order.** The newest order, ord_mwu2xtwj001 (GLD sell, 5,070.14 IDR), has `reduceOnly: false` under `riskApproval.measured`: it ADDS to the existing GLD short and is therefore risk-INCREASING, not risk-reducing. It cites promoted strategy GLD-momentum-lookback30-threshold0 (promotedAt 1795154863611). Verified timing: `order.createdAt` and its fill's `at` are identical at 1795487567779 (0 ms gap); `riskApproval.checkedAt` is 1795487567776, 3 ms before both. That stamp is a risk-check stamp, not a promotion.

**Exits and backing.** Risk-reducing exits carry `reduceOnly: true` under `riskApproval.measured` (e.g. ord_mwk6t684001, ord_mwq1q9c9009, ord_mwe95qen001); openings carry null/false. No new order opened risk without a promoted strategy. The sole historical unbacked opening is ord_mwg5m68m001, reason exactly `XOM-trend-fast30-slow40: target weight 1.00`; that strategy is `research`, never promoted, with zero promotions-ledger entries, and it was closed by reduceOnly exit ord_mwk6t684001. Largest historical order by notional is ord_mw0eheuq001 at 152,374.02 IDR (15.51% of then-NAV 982,240.37), not ord_mwe95qen001 (NVDA orphan exit, 135,009.24 IDR).

**Decisions.** All seven cite a cause: six skipped — "no entry signal" (XOM, IWM, XMRUSD) and "already at target" (GLD twice, AAPL) — and one refused — CL, "data integrity: 30.9% of expected sessions missing". NVDA is untradable on data integrity (31.5% move beyond its 0.3 limit) but has no position and no decision this intake; two historical NVDA buys cited unpromoted NVDA-mean_reversion-entry1-period20 and were closed by an orphan exit. Shortlist rules NVDA-mean_reversion-entry2-5-period30 and NVDA-mean_reversion-entry1-5-period5 pass no checks (prior-patrol note; no shortlist is carried in this snapshot).

**Limits and hygiene.** The 5% daily-loss ceiling is not measurable here (no current-day P&L or day-open NAV); it is not claimed clear. Standing items: `refusals` is empty and `refusalCount` 0 despite the CL decision refusal; CL-mean_reversion-entry1-period10 is promoted on validation metrics although the desk refused it for 30.9% missing sessions (the risk engine blocks its orders, so no risk opens). The promotions list is a rolling window capped at 50 and the freshest batch has five entries; a stable total of 50 does not mean no new promotions.

**Verdict.** Worth noting: the GLD risk-increasing top-up and the two hygiene items. No new unbacked risk.
