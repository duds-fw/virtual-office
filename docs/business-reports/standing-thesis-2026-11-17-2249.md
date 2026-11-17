# Standing Thesis Refresh — 2026-11-17 22:49

**Measured:** 40 candidates recorded in `state/business-candidates.json` (1,107 configurations evaluated; menu size 41); the strongest is `IWM-mean_reversion-entry1-5-period10`.

## Thesis

The leading candidate is `IWM-mean_reversion-entry1-5-period10` — a mean-reversion strategy (period 10, entry 1.5) on IWM, classified `etfs`, provider `nasdaq`, USD, over 296 bars from 2025-09-15 to 2026-11-16. In-sample sharpe 1.6479, sortino 2.7684, total return 0.2008, max drawdown 0.0437, 67 trades; out-of-sample sharpe 1.2741, 20 trades, max drawdown 0.0370.

## Blockers to promotion

- No unmet screening criterion — `checks` are all true and `passes` is true.
- Independent validation is not recorded for this candidate; promotion stays blocked on validation, not on a failed metric.

## The fact that would change the call

- Recording independent validation for `IWM-mean_reversion-entry1-5-period10` (its 20 out-of-sample trades clear the minimum of 10 and its in-sample drawdown is far inside the 0.25 ceiling) would open the promotion path: risk approval (Execution gate, `risk_approval`), compliance sign-off (Promotion gate, `compliance_signoff`), then simulated execution.

## Correction — 2026-11-17 23:20

The blocker above was true when this note was written (22:49) and is now stale. The desk re-measured and recorded independent validation for `IWM-mean_reversion-entry1-5-period10` at 22:57 (`validation.result: pass`, `validatedBy: quality_assurance`, 296 bars 2025-09-15 to 2026-11-16), and the strategy is now **promoted** in the registry. The thesis above is retained unchanged as written; the live status is the registry, not this paragraph.

The standing blocker has therefore moved: the open candidate is no longer IWM but the four proposals the desk refused on re-measurement today (`XLE-trend-fast10-slow20` out-of-sample sharpe -0.53, `XOM-trend-fast10-slow30` out-of-sample sharpe 0.05, `XOM-trend-fast10-slow40` 24 trades, `XOM-trend-fast15-slow20` out-of-sample sharpe -0.21) — each fails the promotion criteria on a measured metric, not on missing paperwork.
