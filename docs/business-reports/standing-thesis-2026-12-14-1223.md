# Standing Thesis Refresh — 2026-12-14 12:23 UTC

Scope: routine thesis-lane refresh. Source: `state/business-candidates.json` (2026-12-14, menu 40, evaluated 40). Simulated only.

## Strongest candidate now (one paragraph)
The strongest passing candidate by in-sample Sharpe is **CAT-momentum-lookback40-threshold0** (CAT, equities, momentum lookback 40 / threshold 0): Sharpe 1.513, Sortino n/a in summary, total return/edge reflected by 70 trades, max drawdown 22.0% (within 25% ceiling), hit-rate positive, OOS Sharpe 2.926 on 18 OOS trades (passes all five criteria: sharpe>=1, OOS sharpe>=0.5, trades>=30, OOS trades>=10, DD<=25%). It is already promoted and currently held as a short CAT position (aligned with weak tape). Runner-up passing candidates: CAT-multi_momentum-fast10-slow30 (Sharpe 1.483, OOS 1.648) and IWM-mean_reversion-entry1-5-period10 (Sharpe 1.452, OOS 0.605) — both also promoted/known.

## Fact that would change the call
A fresh out-of-sample re-measure that drops OOS Sharpe below 0.5 (or lifts max drawdown above 25%, or reduces trade count below floors) would invalidate the promotion case; likewise a desk remeasurement showing live edge decay (as happened with XMRUSD-mean_reversion-entry2-period30, demoted when fresh sharpe fell to 0.93) would force retirement. Until then, hold; no new promotion warranted.
