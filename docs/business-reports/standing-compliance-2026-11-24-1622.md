# Standing Compliance Patrol — 2026-11-24 16:22

This office is an AI research and simulated-trading organisation. It is not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.

**Snapshot checked:** `state/business-snapshot.json`, generated 1795508529752 (08:22:09.752Z). NAV 929,940.53 IDR, cash 933,411.28, gross 275,514.44, leverage 0.296, two open positions (AAPL long 136,021.84; GLD short 139,492.60), realised P&L −63,738.22, fees 6,919.48, drawdown 7.01%.

**New activity: none.** The newest order is `ord_mwu2xtwj001`, GLD sell 5,070.14 IDR (0.55% of NAV), `riskApproval.measured.reduceOnly: false`. That is correct: it **adds** to the existing GLD short (0.022848 → 0.023710 units) and is risk-increasing, not risk-reducing. It is backed by `GLD-momentum-lookback30-threshold0`, promoted 1795154863611 by out-of-sample-validation, and leaves gross 29.63% / leverage 0.296 — within limits. The newest fill, `fil_mwu2xtwj002`, was stamped 02:32:47Z in an earlier desk run; it is not fresh. No order or fill has appeared since.

**Exits and refusals.** All risk-reducing closes carry `reduceOnly: true` with post-position 0; the small top-ups carry `false` and openings `null`. The largest historical order is `ord_mw0eheuq001` at 152,374.02 IDR (15.51% of then-NAV 982,240.37), a reduceOnly GLD close — not `ord_mwe95qen001`, a different order. Sole historical unbacked opening: `ord_mwg5m68m001`, XOM buy 140,797.52 IDR, reason `XOM-trend-fast30-slow40: target weight 1.00` (do not confuse with the demoted `XOM-trend-fast10-slow40`). The promotions ledger has zero entries for that strategy and none near the order; `riskApproval.checkedAt`, 2 ms earlier, is a risk-check stamp, not a promotion. The strategy is research with failed validation. That risk was closed by reduceOnly exit `ord_mwk6t684001`.

**Decisions:** six — five skipped (three "already at target", two "no entry signal") and one refused (CL: "data integrity: 30.9% of expected sessions missing"). All cite causes.

**Not measurable:** the 5% daily-loss ceiling — no current-day P&L or day-open NAV in the snapshot; do not claim it clear.

**Record hygiene (still open):** `refusals` is empty and `refusalCount` 0 although decisions records the CL refusal. `CL-mean_reversion-entry1-period10` is promoted on validation metrics (OOS Sharpe 4.02, 46 trades) while the desk refused the same strategy for 30.9% missing sessions; the risk engine blocks its orders, so no risk opens, but the tension stands. The 50-entry promotions list is a rolling cap: fresh four-promotion batches append as old ones roll off, so a stable total of 50 is not "no new promotions".
