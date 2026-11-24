# Standing Compliance Patrol — 2026-11-24 14:22 (simulated IDR)

**Scope (files only).** Snapshot generatedAt 1795501329767: account, 2 positions, 28 orders, 28 fills, risk limits, 6 decisions, refusals, 50-entry promotions window. This is an AI research and simulated-trading office — not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.

**No new activity.** No order or fill since the earlier desk run: newest order `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR) and fill `fil_mwu2xtwj002` share timestamp 1795487567779 (02:32:47Z) — not fresh this intake.

**Risk marking.** `ord_mwu2xtwj001` has `riskApproval.measured.reduceOnly: false` — correctly: a GLD sell into an existing short ADDS exposure, so it is risk-INCREASING, not risk-reducing. Genuine exits carry `reduceOnly: true` (e.g. `ord_mwk6t684001` XOM sell), historical opens `null`.

**Unpromoted opening (historical).** `ord_mwg5m68m001` (XOM buy, 140,797.52 IDR) cites `XOM-trend-fast30-slow40: target weight 1.00`; that strategy is `research`, never promoted — later closed by the reduceOnly exit `ord_mwk6t684001`. Live AAPL/GLD positions and the newest order have promoted backing; no current risk opened without promotion.

**Decisions.** Six: five skipped — three "already at target" (GLD base, AAPL, GLD +2%), two "no entry signal" (XOM fast10-slow30, XMRUSD) — one refused: CL-mean_reversion-entry1-period10, "data integrity: 30.9% of expected sessions missing". All cite cause.

**Standing hygiene.** `refusals` empty / `refusalCount` 0 despite that CL refusal in decisions. CL-mean_reversion-entry1-period10 is promoted on validation metrics yet the desk refused it for 30.9% missing sessions; the risk engine blocks its orders, so no risk opens, but the tension stands. Promotions hold at 50 because the window is capped: a fresh four-entry batch (XOM fast10-slow30, GLD +2%, CL MRev, AAPL 10/20 at 1795501329xxx) appended as old entries rolled off — not "no new promotions".

**Not measurable.** The 5% daily-loss ceiling (limit 0.05, kill switch off) cannot be cleared: no current-day P&L and no day-open NAV; `dailyChangePct` is no substitute.

**Figures.** NAV 929,940.53; cash 933,411.28; gross 275,514.44; leverage 0.296; drawdown 7.01%; realised P&L -63,738.22; fees 6,919.48; 2 positions; tradesToday 1.
