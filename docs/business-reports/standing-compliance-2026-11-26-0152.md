# Standing Compliance Patrol — 2026-11-26 01:52

## Summary
All hard risk limits respected. Kill switch off. NAV 933,396 IDR, drawdown 6.66% (limit 25%), leverage 0.30 (limit 2.0), gross exposure 28.1% (limit 100%), 2 open positions (limit 6), 0 trades today (limit 20). Realized PnL -63,738 IDR; fees 6,919 IDR. No limit breach recorded. Closest call: one order carried dailyChangePct -4.85% against the 5% daily-loss limit.

## Notable refusals / orders
- **CL refusal not counted.** The desk refused to trade promoted strategy `CL-mean_reversion-entry1-period10` (reason: "data integrity: 30.7% of expected sessions missing"), yet it still shows `status: promoted`, appears in `promotions[]`, and `refusals[]` is empty with `refusalCount: 0`. Reconcile: demote on data-integrity grounds or clear the refusal; do not leave a promoted strategy the desk will not trade.
- **Four orphan exits executed cleanly** for strategies not promoted at order time (IWM, XOM 30/40, GLD momentum, NVDA mean reversion); positions now only AAPL (long) and GLD (short). No stale positions.
- **Stale "pass" validations on demoted research strategies.** `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, and `XOM-trend-fast10-slow40` still carry `validation.result: "pass"` while their own metrics and `validation.refused` blocks show OOS Sharpe below 0.5 (and, for XOM 10/40, 24 trades < 30). Status is correctly `research`; the validation flags are misleading and should be flipped to `fail`.
- **Duplicate GLD exposure to verify.** Two promoted momentum strategies target GLD (`...-threshold0` and `...-threshold0-02`), both skipped as "already at target" this run. Confirm combined target weights do not exceed the 20% per-position cap if both fire together.
- **NVDA-mean_reversion-entry1-period20** remains `research` after a failed re-measurement (Sharpe 0.57 < 1, OOS -0.63 < 0.5); not held. No action.

## Verdict
Clear on all limits. Two reconciliation items to close before the next promotion cycle: (1) CL data-integrity refusal vs promoted status, and (2) stale validation flags on three demoted strategies. One exposure check outstanding (GLD duplicate).