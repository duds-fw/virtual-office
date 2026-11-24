# Standing Compliance Patrol — 2026-11-24 12:42

## What was checked
Inter-intake patrol against the current `state/business-snapshot.json` (generated 2026-11-24T04:42:09Z): account, 2 open positions, 28 orders, 28 fills, 6 decisions, refusals/refusalCount, promotions and risk limits. All capital is simulated IDR.

## Activity
No new order or fill this intake. The most recent fill on record, `fil_mwu2xtwj002` (GLD sell, 2026-11-24T02:32:47Z), belongs to an earlier desk run and is not fresh; nothing has traded since. Current account: NAV 929,940.53, cash 933,411.28, gross 275,514.44, leverage 0.296, 2 open positions (AAPL long, GLD short). Realised P&L −63,738.22, fees paid 6,919.48, drawdown 7.01%.

## Worth noting
- **No new risk opened.** The latest order `ord_mwu2xtwj001` records `backingStrategy` GLD-momentum-lookback30-threshold0, promoted by out-of-sample-validation, with no warnings. Its 5,070.14-IDR GLD sell is a small weight top-up (0.55% of NAV), correctly marked `reduceOnly: false`.
- **Exits marked correctly.** All 11 risk-reducing exits in the order history carry `riskApproval.measured.reduceOnly: true` with post-position 0; entries are null/false. No exit is mislabelled.
- **Decisions cite their cause.** Exactly six: five skipped (no entry signal ×2, already at target ×3) and one refused — CL-mean_reversion-entry1-period10, "data integrity: 30.9% of expected sessions missing". All six state a reason.
- **Record hygiene 1 (standing):** `refusals` is empty and `refusalCount` is 0 while `decisions` records that refusal. The refusal is not mirrored in the refusal ledger.
- **Record hygiene 2 (standing):** CL-mean_reversion-entry1-period10 is nonetheless marked `promoted` on validation metrics (OOS Sharpe 4.02, 46 trades, 114 bars) while the desk refused the same strategy for 30.9% missing sessions. The risk engine blocks its orders — there is no CL order, fill or position — so no risk is open, but the promotion/refusal tension stands.

## Not assessable
The 5% daily-loss ceiling (`maxDailyLossPct` 0.05) is **not measurable** from this snapshot: there is no current-day P&L or day-open NAV. It is not claimed clear. Kill switch is off; other measurable limits are within bounds (leverage 0.296 < 2, gross 29.6% < 100%, 2 ≤ 6 open positions, 1 ≤ 20 trades today).

This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager.
