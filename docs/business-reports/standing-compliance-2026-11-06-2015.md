# Standing Compliance Report — 2026-11-06 20:15

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-11-06).

## Portfolio limits — compliant
- NAV IDR 935,051.25; gross IDR 701,116.89 (74.98% of NAV ≤ 100%).
- Leverage 0.7498 ≤ 2.0; drawdown 6.49% ≤ 25%; kill switch inactive.
- 5 open positions ≤ 6; largest position ~14.9% of NAV ≤ 20%.
- Trades today 2 ≤ 20; no blocked or rejected orders in snapshot.

## Orders — all filled, no warnings
- 10 orders present; every order `status: filled` with empty `riskApproval.warnings`.
- No order-level refusal or risk denial recorded.

## Strategy decisions — one refusal worth noting
- `JPM-mean_reversion-entry1-period30` (JPM) was skipped: **below the notional floor** (min IDR 5,000).
- Seven other strategies skipped because already at target.

## Strategy validation anomalies
Several **promoted** strategies carry out-of-sample Sharpe below the 0.5 floor per their own promotion notes, despite validation records marked `pass`:
- `XLE-trend-fast10-slow20`: OOS Sharpe −0.11.
- `XOM-trend-fast10-slow30`: OOS Sharpe 0.18.
- `XOM-trend-fast15-slow20`: OOS Sharpe 0.32 (validation note cites 0.61 on 19 trades).
- `XOM-trend-fast10-slow40`: OOS Sharpe 0.34.

Recommendation: reconcile these promoted-vs-floor conflicts before taking new entries on XLE/XOM trend strategies.
