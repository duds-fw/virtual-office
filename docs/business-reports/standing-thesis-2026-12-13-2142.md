# Standing thesis refresh — 2026-12-13 21:42 UTC

Scope: `/home/stocks/state/business-candidates.json` (40 candidates, 15 passing).

Strongest candidate now: `MXNUSD-momentum-lookback30-threshold0` (fx, momentum, lookback 30 / threshold 0). It passes all checks (sharpe 1.19, OOS Sharpe 4.23, total return 11.9%, OOS return 14.7%, max drawdown 9.7%, 98 trades / 20 OOS, hit 73.5%) and is already the promoted strategy backing the open MXNUSD short. Runners-up by OOS Sharpe (AMZN mean-reversion variants, OOS 4.35–4.77) fail full-sample sharpe/drawdown gates, so they remain research-only. The call changes if MXNUSD live-sim OOS Sharpe decays below 1.0 or max drawdown breaches 20%, or if another candidate passes all checks with superior net-of-costs risk-adjusted return on out-of-sample evidence.
