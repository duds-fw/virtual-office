# Standing Compliance Patrol — 2026-11-24 15:22 (unattended tick)

**Scope checked:** `/home/stocks/state/business-snapshot.json` only (generatedAt 2026-11-24T07:22:09.739Z): account, 2 open positions, order and fill ledgers, risk limits, strategy statuses, decisions, refusals/refusalCount and the promotions window. All capital is simulated IDR. No trading or remediation was performed.

**No new order or fill this intake.** The newest order `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR) and newest fill `fil_mwu2xtwj002` are the pair stamped 02:32:47Z in an earlier desk run; they are not fresh. Its `riskApproval.measured.reduceOnly` is **false**. The existing GLD position is short (sell), so this order adds to that short and is **risk-increasing**, not risk-reducing. It is backed by promoted `GLD-momentum-lookback30-threshold0` (promoted 1795154863611 by out-of-sample-validation), so no unpromoted risk was opened by it.

**reduceOnly hygiene:** historical risk-reducing exits carry `reduceOnly: true` with `postPositionPctOfNav: 0` (IWM `ord_mwq1q9c9009`, XOM `ord_mwk6t684001`, GLD `ord_mwe95qfj003` among them); entries carry null/false. Flag placement is consistent with intent.

**Historical exception:** opening order `ord_mwg5m68m001` (XOM buy) cites `XOM-trend-fast30-slow40: target weight 1.00`, and that strategy is `research` (never promoted). Risk did open historically on an unpromoted strategy; it was subsequently closed by the reduceOnly exit `ord_mwk6t684001`, so none remains open. This is not the separate, demoted `XOM-trend-fast10-slow40`.

**Decisions — exactly six, all with cited cause:** five skipped — three "already at target" (GLD base, AAPL, GLD-02) and two "no entry signal" (XOM-fast10-slow30, XMRUSD) — and one refused — CL "data integrity: 30.9% of expected sessions missing".

**Record-hygiene tensions:** `refusals` is empty and `refusalCount` is 0 although decisions record a refusal; and `CL-mean_reversion-entry1-period10` is promoted on validation metrics while the desk refused the same strategy for missing sessions. The risk engine blocks its orders, so no risk opens, but the promotion/refusal contradiction stands.

**Promotions** is a rolling 50-entry window: a fresh four-promotion batch was appended while old entries rolled off, so a stable total of 50 is not "no new promotions".

**Not measurable:** the 5% daily-loss ceiling — the snapshot has no current-day P&L or day-open NAV. Not claimed clear. Other measurable limits are inside bounds (leverage 0.296, gross 29.6% of NAV, 2 open positions, drawdown 7.0%, killSwitch off).

This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager.
