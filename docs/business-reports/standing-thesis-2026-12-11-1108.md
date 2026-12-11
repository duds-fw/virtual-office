# Standing Thesis Refresh — 2026-12-11 11:08 UTC

Scope: thesis lane refresh (task_svimod, aie). Source: /home/stocks/state/business-candidates.json (date 2026-12-11, menuSize 40, 5 passing).

## Strongest candidate now
**IWM-mean_reversion-entry1-5-period10** (IWM, etfs, mean_reversion, entry=1.5 period=10) is the strongest candidate by Sharpe (1.482) with max drawdown 4.37%, 70 trades, and all checks passing (sharpe, drawdown, trades, OOS gates satisfied). It is already promoted and held at target in the live-sim book, which aligns the thesis with current exposure.

Runner-ups (passing): GLD-momentum-lookback30-threshold0 (Sharpe 1.275, dd 13.87%, 102 trades), GLD-momentum-lookback30-threshold0-02 (1.236, dd 13.87%), XMRUSD-mean_reversion-entry2-period30 (1.088, dd 23.58% — near drawdown limit). CL-mean_reversion-entry1-period10 fails OOS trades gate (not passing).

## Fact that would change the call
Revoke/replace the IWM mean-reversion call if out-of-sample performance degrades (OOS Sharpe turns negative or OOS trades fail), if live-sim drawdown breaches the 25% book limit or strategy dd exceeds its observed 4.4% band materially, or if IWM regime shifts to sustained trend (mean-reversion edge breaks).