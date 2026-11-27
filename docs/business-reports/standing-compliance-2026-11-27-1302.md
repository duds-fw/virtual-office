# Standing compliance patrol — 2026-11-27 13:02

Source: `state/business-snapshot.json` (date 2026-11-27).

## 1. Orders, rejections and refusals

No orders rejected: every recorded order is `filled`; `refusals: []`, `refusalCount: 0`, `risk.killSwitch: false`. Five desk decisions were `skipped`: "already at target" (GLD, AAPL, GLD-02) and "no entry signal" (IWM, XMRUSD). Six strategy-level `validation.refused` checks at 2026-11-27T05:02:09Z are on record and are not hidden:

- "out-of-sample sharpe -1.14 is below 0.5" (XLE-trend-fast10-slow20)
- "out-of-sample sharpe 0.31 is below 0.5" (XOM-trend-fast10-slow30; also its demotion reason)
- "out-of-sample sharpe -0.36 is below 0.5" (XOM-trend-fast15-slow20)
- "out-of-sample sharpe 0.02 is below 0.5", "24 trades is below 30" (XOM-trend-fast10-slow40)
- "sharpe 0.55 is below 1" (JPM-mean_reversion-entry1-5-period10)
- "9 out-of-sample trades is below 10" (CL-mean_reversion-entry1-period10)

## 2. Observed state vs hard limits

NAV 933129.0555989336 IDR. Largest instrument GLD 142806.70860589834 IDR (~15.3% of NAV) vs 20%; whole book gross 285331.19010131055 IDR (~30.6%) vs 100%; leverage 0.3057789149199403 vs 2x; drawdown 0.0668709444010664 vs 25%; open positions 2 vs 6. Latest order 5070.136014965214 IDR (0.005452048373114957 of NAV; largest recorded `orderPctOfNav` 0.15004994629788648) vs one-order 20%. None breached. No current account-level daily-loss field exists; the most negative recorded `dailyChangePct` is -0.04851372589834912 vs the 5% cap — not breached.

## 3. Trades today

0 of 20 daily trades.

## 4. Live trading and capital

`capital.amount` is 1000000 IDR; desk-sourced orders carry matching IDR fills, and one strategy note states "paper_only". The file shows no brokerage routing, funding record or real-capital confirmation: live trading and the use of real money are not verified by this snapshot.
