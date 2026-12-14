# Standing Compliance Patrol — 2026-12-14 11:15

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-14; 15 orders, all filled; `risk.tradesToday`=0; `risk.killSwitch`=false).

**Orders / refusals.** No top-level refusals (`refusals=[]`, `refusalCount=0`). All 15 recorded orders are `filled`; every `riskApproval.warnings` is empty. Kill switch off. Account: NAV 908,844.51 IDR, drawdown 9.12% vs 25% limit, leverage 0.758x vs 2x, gross 75.27% vs 100%, 5/6 open positions, largest position 15.17% (GLD) vs 20% cap. Trades today 0 vs 20 cap.

**Notable orders.** Six orphan-exit fills (XMRUSD, IWM, XOM, GLD, NVDA) ran `reduceOnly` after their backing strategies were demoted — positions closed without a promoted strategy behind them; no new entry was opened unbacked. All five current open positions map to promoted strategy IDs (GLD, IWM, MXNUSD, CAT, EEM). 8 promoted, 17 research, 0 validated, 0 retired.

**Promotion discipline.** 16 research strategies carry `validation.refused` entries (sharpe / out-of-sample sharpe / trade-count / drawdown failures); none was promoted. Two demotions on record (XMRUSD, GLD-02), both followed by re-promotion after re-validation. No live trading, real capital, or external publishing enabled.

**Audit gaps.** `tradesToday` reads 0 against 15 historical fills (stale/reset counter); no `dailyPnlIdr` field, so the 5% daily-loss limit stays unverifiable. No breach observed; no escalation needed. Track the control gap.