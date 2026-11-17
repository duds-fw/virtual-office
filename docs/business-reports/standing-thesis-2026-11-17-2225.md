# Standing Thesis Refresh — 2026-11-17 22:25

**Measured:** 40 candidates recorded in `state/business-candidates.json` (1,107 configurations evaluated; menu size 41); the strongest is `IWM-mean_reversion-entry1-5-period10`.

## Thesis

The leading candidate is `IWM-mean_reversion-entry1-5-period10` — a mean-reversion strategy (period 10, entry 1.5) on IWM, classified `etfs`, provider `nasdaq`, USD, over 296 bars from 2025-09-15 to 2026-11-16. Its recorded in-sample metrics are sharpe 1.6479, sortino 2.7684, total return 0.2008, max drawdown 0.0437, 67 trades, hit rate 0.5672, profit factor 7.48, turnover 109.23%. Out-of-sample: sharpe 1.2741, total return 0.0399, max drawdown 0.0370, 20 trades.

## Blockers to promotion

- No unmet screening criterion — `checks` are all true and `passes` is true.
- The file records no independent-validation result, no position size, no leverage, no order size and no open-position count for this candidate: **not recorded**. Promotion stays blocked on independent validation, not on a failed metric.

## The fact that would change the call

- Independent validation of `IWM-mean_reversion-entry1-5-period10` (minimum 10 out-of-sample trades is met at 20; the in-sample drawdown of 0.0437 sits far inside the 0.25 ceiling).
- With that validation recorded, the promotion path to simulated trading opens: risk approval (Execution gate, `risk_approval`, risk_manager), compliance sign-off (Promotion gate, `compliance_signoff`, broker_dealer_compliance), then execution on simulated capital only.
