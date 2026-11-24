# Standing compliance patrol — 2026-11-24 15:42 (inter-intake)

**Status: clear on measurable controls; two standing record-hygiene items and a promotion/validation tension remain. No new order or fill this intake.**

This office is an AI research and simulated-trading organisation. It is not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.

**Snapshot checked.** `state/business-snapshot.json` (2026-11-24, generatedAt 1795506129745): NAV 929,940.53 IDR, cash 933,411.28, gross 275,514.44, leverage 0.296, realised P&L -63,738.22, fees 6,919.48, drawdown 7.01%, 2 open positions (AAPL long 136,021.84, GLD short 139,492.60). Kill switch off. Measurable limits pass: gross 29.6% of NAV, leverage 0.30 < 2, positions 2 < 6, tradesToday 1 < 20, drawdown 7.0% < 25%, each position ~15% < 20%.

**Orders / risk-reducing exits.** No new order or fill since the last desk run: the newest order ord_mwu2xtwj001 (GLD sell, 5,070.14 IDR) and newest fill fil_mwu2xtwj002 were stamped 02:32:47Z in that earlier run — neither is fresh this intake. Correction: ord_mwu2xtwj001 has `reduceOnly: false` under `riskApproval.measured`; it adds to the existing GLD short and is risk-INCREASING, not risk-reducing. It is correctly so marked and backed by promoted strategy GLD-momentum-lookback30-threshold0, so no unbacked risk opened. Real exits (ord_mwq1q9c9009 IWM, ord_mwk6t684001 XOM) are `reduceOnly: true` with post-position 0. Historical exception: ord_mwg5m68m001 (XOM buy) opened on `XOM-trend-fast30-slow40: target weight 1.00` while that strategy was `research` (never promoted); it was later closed by orphan exit ord_mwk6t684001. Use the exact id — not `XOM-trend-fast10-slow40`, a different demoted strategy.

**Refusals / decisions.** All six decisions cite a cause: five skipped — three "already at target" (GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02) and two "no entry signal" (XOM-trend-fast10-slow30, XMRUSD-mean_reversion-entry2-period30) — and one refused (CL-mean_reversion-entry1-period10: "data integrity: 30.9% of expected sessions missing").

**Standing hygiene items.** (1) `refusals` is empty and `refusalCount` 0, yet decisions records a data-integrity refusal. (2) CL-mean_reversion-entry1-period10 is `promoted` on validation metrics while the desk refused it for 30.9% missing sessions; the risk engine blocks its orders so no risk opens, but the tension stands.

**Promotions.** The list is a 50-entry rolling window. A fresh four-promotion batch (XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0-02, CL-mean_reversion-entry1-period10, AAPL-trend-fast10-slow20, stamped at snapshot generation) was appended as older entries rolled off; a stable total of 50 does not mean no new promotions.

**Not measurable.** The 5% daily-loss ceiling (maxDailyLossPct 0.05) cannot be assessed — the snapshot has no current-day P&L or day-open NAV. No clearance claimed.
