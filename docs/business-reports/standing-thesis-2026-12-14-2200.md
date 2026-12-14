# Standing Thesis Refresh — 2026-12-14 22:00

Scope: routine thesis-lane refresh between scheduled intakes. Source: `state/business-candidates.json` (2026-12-14, menu 40). Simulated capital only; live trading OFF; real capital OFF.

## Strongest candidate now
**CAT-momentum-lookback40-threshold0** (equities, CAT) is the strongest on the measured menu: Sharpe 1.51 (OOS 2.93), total return 83.6% (OOS 44.4%), max drawdown 22.0% (OOS 15.1%), 70 trades (OOS 18), hit rate 75.7%, profit factor 3.52 — all checks pass (Sharpe, OOS Sharpe, trades, OOS trades, drawdown). It is a simple 40-bar momentum rule (threshold 0) with positive out-of-sample confirmation, which makes it the cleanest risk-adjusted candidate in the current set (ahead of CAT-momentum-lookback30-threshold0 Sharpe 1.48/dd 14.6% and IWM-mean_reversion-entry1.5-period10 Sharpe 1.45/dd 4.4%, the latter being lower-return but lower-drawdown).

## What would change the call
The call breaks if out-of-sample momentum on CAT mean-reverts (OOS Sharpe collapses below the 0.5 floor or drawdown breaches 25%), or if CAT's 5d slide (-9.62%, largest 5d decliner) extends into a trend-regime break that invalidates the 40-bar lookback; a sustained drawdown >25% or loss of OOS trade count would disqualify it under the promotion criteria.
