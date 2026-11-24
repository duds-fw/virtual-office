# Standing compliance patrol — 2026-11-24 11:42

**Scope checked.** Inter-intake patrol against `state/business-snapshot.json` (generated 2026-11-24T03:42:09Z / 11:42 local): account, 2 positions, 28 orders and 28 fills, risk limits, 6 decisions, `refusals`/`refusalCount`, and promotions. Base capital 1,000,000 simulated IDR; NAV 929,940.53, cash 933,411.28, gross 275,514.44, leverage 0.2963, drawdown 7.0%, tradesToday 1. Kill switch off; all measured risk limits within bounds.

**Worth noting.**
- Most recent fill (carried forward from an earlier desk run, not new this intake): `ord_mwu2xtwj001`, GLD sell 0.000862 units / 5,070.14 IDR, filled 02:32:47Z, ~69 minutes before snapshot generation; no new order or fill occurred in this patrol. It tops up an existing short to target weight, so `reduceOnly: false` under `riskApproval.measured` is appropriate. It is backed by promoted `GLD-momentum-lookback30-threshold0` (by out-of-sample-validation), carries no risk warnings, and clears the 5,000 IDR minimum notional by only 70 IDR — monitor, not a breach.
- The desk refused `CL-mean_reversion-entry1-period10` at intake with a cited cause: "data integrity: 30.9% of expected sessions missing". No CL order filled and no risk opened.

**Control checks.** Risk-reducing exits carry `reduceOnly: true` under `riskApproval.measured` with `postPositionPctOfNav: 0` (IWM `ord_mwq1q9c9009`, XOM `ord_mwk6t684001`, GLD `ord_mwe95qfj003`, NVDA `ord_mwe95qen001`, plus the sign-reversal exits); entries carry `null`/`false`. All six decision records state a reason, and strategy-level refusal records cite numeric failures (e.g. held-out Sharpe below 0.5, trade count below 30). No order in this snapshot opened risk without promotion evidence: recent entries carry `backingStrategy`/`strategyPromotedAt` or sit inside a documented promotion window; the four oldest bootstrap buys predate recorded promotion timestamps and are the initial paper-trading seed, not new risk. The promotions log repeats the same four IDs with identical reasons across cycles — re-assertions, not new evidence.

**Standing record-hygiene items (still present).**
1. `refusals` is empty and `refusalCount` is 0 although `decisions` records the CL data-integrity refusal above; refusal telemetry understates desk activity.
2. `CL-mean_reversion-entry1-period10` is `promoted` on QA validation metrics (Sharpe 1.20, held-out 4.02, 46/11 trades, drawdown 9.2%) while the desk refused the same strategy for 30.9% missing sessions. Promotion evidence and the data-integrity judgment disagree; the risk engine blocks its orders, so no risk is open. Reconcile the promotion status or the data-quality gate.

**Status.** No unbacked risk-taking, unmarked exit, or uncited refusal found. The two hygiene items carry forward. This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.
