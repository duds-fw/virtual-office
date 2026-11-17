# Standing Thesis Refresh — 2026-11-17 22:49

**Measured:** 40 candidates recorded in `state/business-candidates.json` (1,107 configurations evaluated; menu size 41); the strongest is `IWM-mean_reversion-entry1-5-period10`.

## Thesis

The leading candidate is `IWM-mean_reversion-entry1-5-period10` — a mean-reversion strategy (period 10, entry 1.5) on IWM, classified `etfs`, provider `nasdaq`, USD, over 296 bars from 2025-09-15 to 2026-11-16. In-sample sharpe 1.6479, sortino 2.7684, total return 0.2008, max drawdown 0.0437, 67 trades; out-of-sample sharpe 1.2741, 20 trades, max drawdown 0.0370.

## Blockers to promotion

- No unmet screening criterion — `checks` are all true and `passes` is true.
- Independent validation is not recorded for this candidate; promotion stays blocked on validation, not on a failed metric.

## The fact that would change the call

- Recording independent validation for `IWM-mean_reversion-entry1-5-period10` (its 20 out-of-sample trades clear the minimum of 10 and its in-sample drawdown is far inside the 0.25 ceiling) would open the promotion path: risk approval (Execution gate, `risk_approval`), compliance sign-off (Promotion gate, `compliance_signoff`), then simulated execution.
