# Standing Compliance Patrol — 2026-11-26

## Summary
All hard risk limits respected. Kill switch off. NAV 933,396 IDR, drawdown 6.66% (limit 25%), leverage 0.30 (limit 2.0), gross exposure 28.1% (limit 100%), 2 open positions (limit 6), 0 trades today (limit 20). Realized PnL -63,738 IDR (-6.4% of capital); fees 6,919 IDR. No limit breach recorded.

## Notable refusals / orders
- **Decision-level refusal not captured in `refusals[]`.** The desk refused to act on promoted strategy `CL-mean_reversion-entry1-period10` (CL) with reason "data integrity: 30.7% of expected sessions missing", yet the strategy still shows `status: promoted` and appears in the `promotions` list. The top-level `refusals` array is empty and `refusalCount` is 0, so this refusal is invisible to the refusals counter. Reconcile: either demote CL on data-integrity grounds or clear the refusal; do not leave a promoted strategy that the desk will not trade.
- **Duplicate promoted exposure on GLD.** Two promoted momentum strategies target GLD (`GLD-momentum-lookback30-threshold0` and `...-threshold0-02`); both skipped as "already at target" this run. Confirm combined target weights do not double-count the 15% per-position cap.
- **Orphan exits executed cleanly** for demoted/unpromoted strategies (IWM, XOM, NVDA, GLD, XLE, AAPL reversals); positions now only AAPL (long) and GLD (short). No stale positions detected.
- **Demoted/research strategies with failed validation remain in `research`** (NVDA mean reversion: sharpe 0.57, OOS -0.63; XOM 10/40: OOS 0.40; XOM 30/40: OOS 0.21; JPM 10-bar: sharpe 0.89). None currently held. No action required beyond keeping them unpromoted.

## Verdict
Clear on limits; one reconciliation item (CL data-integrity refusal vs promoted status) and one duplicate-exposure check (GLD) to close before next promotion cycle.
