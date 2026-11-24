# Standing compliance patrol — 2026-11-24 16:52

**Status.** No new order or fill since fil_mwu2xtwj002 at 02:32:47Z (28 orders / 28 fills); nothing new needs intervention, though two record-hygiene items remain.

**Checked (snapshot generatedAt 1795510329757):** account, 2 positions, orders, fills, risk limits, strategies, 7 decisions, refusals, promotions. NAV 928,144.25 IDR; cash 933,411.28; gross 282,488.57; leverage 0.3044; drawdown 7.19%; kill switch off. AAPL long 138,610.77 and GLD short 143,877.80 are ~14.9%/15.5% of NAV, under the 20% cap; gross, leverage and drawdown are within limits. The 5% daily-loss ceiling is not measurable (no current-day P&L or day-open NAV) and is not claimed clear.

**Orders.** Newest order ord_mwu2xtwj001 (GLD sell, 5,070.14 IDR) has `riskApproval.measured.reduceOnly: false`: it adds to the GLD short and is **risk-increasing**, not an exit. Real exits carry `reduceOnly: true` in that block (e.g. ord_mwk6t684001). Largest historical notional is ord_mw0eheuq001, 152,374.02 IDR (15.51% of then-NAV 982,240.37), a reduceOnly cover — not ord_mwe95qen001 (NVDA orphan exit, 135,009.24 IDR).

**Backing and decisions.** Sole historical unbacked opening: ord_mwg5m68m001, reason exactly `XOM-trend-fast30-slow40: target weight 1.00`; strategy `research`, never promoted, zero fast30-slow40 promotions entries. Its checkedAt 2 ms before the order is a risk-check stamp, not a promotion. ReduceOnly exit ord_mwk6t684001 closed it. No other or new unbacked opening. All 7 decisions cite causes: skipped "no entry signal" ×3, "already at target" ×3, refused "data integrity: 30.9% of expected sessions missing" ×1 (CL).

**New intake.** NVDA is untradable on data integrity: market file shows a 31.5% move on 2026-11-23 beyond the 0.3 limit (ret1d 31.48%, maxMovePct 0.3148). No NVDA position or decision; the two historical NVDA buys cite unpromoted NVDA-mean_reversion-entry1-period20 and were closed by orphan exit ord_mwe95qen001 — not new unbacked risk.

**Record hygiene.** `refusals` empty, `refusalCount` 0 despite the decision-level refusal. CL-mean_reversion-entry1-period10 was promoted on validation metrics while the desk refused it for 30.9% missing sessions; the risk engine blocks its orders, no risk opens. Promotions is a rolling 50-entry window; the freshest batch has five entries (adding IWM-mean_reversion-entry1-5-period10) — stable total 50 is not "no new promotions".

This is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.
