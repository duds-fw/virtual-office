# Standing compliance patrol — 2026-11-27 14:02

**Events.** Every recorded order is `filled`; no rejected orders. `refusals: []`, `refusalCount: 0`, kill-switch `false`. Six promotion refusals at 2026-11-27T06:02Z, reasons verbatim:
- XLE-trend-fast10-slow20: "out-of-sample sharpe -1.14 is below 0.5"
- XOM-trend-fast10-slow30: "out-of-sample sharpe 0.31 is below 0.5"
- XOM-trend-fast15-slow20: "out-of-sample sharpe -0.36 is below 0.5"
- XOM-trend-fast10-slow40: "out-of-sample sharpe 0.02 is below 0.5"; "24 trades is below 30"
- JPM-mean_reversion-entry1-5-period10: "sharpe 0.55 is below 1"
- CL-mean_reversion-entry1-period10: "9 out-of-sample trades is below 10"

Skipped decisions: "already at target" (GLD x2, AAPL), "no entry signal" (IWM, XMRUSD). Older validation failures remain recorded in `strategies`.

**Hard limits — none breached.** Position 20%: AAPL 142524.4814954122 / GLD 142806.70860589834 IDR vs NAV 933129.0555989336 (approvals: 0.15). Book 100%: gross 285331.19010131055 IDR. Leverage 2x: 0.3057789149199403. Drawdown 25%: 0.0668709444010664. Daily loss 5%: latest order approval records dailyChangePct -0.000003869702596246478; no account-level daily-loss value in the file. Open positions 6: 2. One order 20% NAV: latest orderPctOfNav 0.005452048373114957 (earlier approvals 0.15). Realized PnL -63738.22499143033 IDR; fees paid 6919.480564493683 IDR.

**Trades today:** 0 / 20.

**Live trading / real capital:** The file declares capital 1000000 IDR, an NAV/cash ledger and desk-sourced fills (`currency: "USD"`, IDR prices). No broker link, live/paper mode or funding record appears; one strategy note says "paper_only". The file supports no claim of live real-money trading.
