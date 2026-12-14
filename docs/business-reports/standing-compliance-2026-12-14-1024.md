# Standing Compliance Patrol — 2026-12-14 10:24

Source: `state/business-snapshot.json` (generated 2026-12-14). No findings invented.

## Account / risk posture
- NAV 908,844.51 IDR; drawdown 9.12% (limit 25%); leverage 0.76 (limit 2.0); 5 open positions (limit 6); trades today 0 (limit 20).
- Kill switch: **off** (file `risk-kill-switch` not tripped).
- All desk orders in the snapshot carry empty `riskApproval.warnings` arrays; no order-level compliance exception recorded.
- Top-level `refusals`: `[]` (`refusalCount` 0). No runtime order refusal logged this cycle.

## Strategy promotion refusals (validation.refused)
Six strategies carry a recorded promotion refusal on the latest re-measurement:
1. `XLE-trend-fast10-slow20` — sharpe 0.97 < 1; out-of-sample sharpe -1.94 < 0.5.
2. `XLE-trend-fast10-slow30` — out-of-sample sharpe -0.07 < 0.5.
3. `XOM-trend-fast10-slow30` — out-of-sample sharpe -0.07 < 0.5.
4. `XOM-trend-fast15-slow20` — out-of-sample sharpe -0.08 < 0.5.
5. `XOM-trend-fast10-slow40` — 24 trades < 30 (minTrades).
6. `JPM-mean_reversion-entry1-5-period10` — sharpe 0.51 < 1; out-of-sample sharpe 0.45 < 0.5.
Also `CL-mean_reversion-entry1-period10` — 7 out-of-sample trades < 10.

## Demotions
- `XMRUSD-mean_reversion-entry2-period30` — demoted 2026-12-13 by desk-remeasurement: sharpe 0.93 < 1.
- `GLD-momentum-lookback30-threshold0-02` — demoted by quality_assurance: out-of-sample sharpe 0.36 < 0.5.

## Promoted book
Eight strategies currently `promoted`: GLD momentum 30, IWM mean-reversion 10/1.5σ, AAPL 10/20 trend, XMRUSD mean-reversion 30/2, GLD momentum 30 (+2%), MXNUSD momentum 30, CAT momentum 40, EEM mean-reversion 10/1σ. All cleared the five office criteria on the latest re-measurement; simulated trading only, no live capital.

## Verdict
No order or runtime refusal this cycle. Standing compliance clear at the account/risk layer; strategy-level promotion refusals and two demotions are recorded and consistent with office policy. No action required beyond continued desk re-measurement.