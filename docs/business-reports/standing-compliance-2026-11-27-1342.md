# Standing compliance patrol — 2026-11-27 13:42

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795758130085).

## Events
No orders today; every recorded order is `filled`. Skipped decisions quote "already at target" (GLD, AAPL, GLD-02) and "no entry signal" (IWM, XMRUSD). `refusals: []`, `refusalCount: 0`, `risk.killSwitch: false` — yet six `validation.refused` records (2026-11-27T05:42:09Z) report failures verbatim: "out-of-sample sharpe -1.14 is below 0.5"; "out-of-sample sharpe 0.31 is below 0.5"; "out-of-sample sharpe -0.36 is below 0.5"; "out-of-sample sharpe 0.02 is below 0.5"; "24 trades is below 30"; "sharpe 0.55 is below 1"; "9 out-of-sample trades is below 10".

## Hard limits (observed vs limit)
Largest position 142,806.71 IDR (~15.3% NAV) < 20%; gross 285,331.19 IDR (~30.6% NAV) < 100%; leverage 0.3058x < 2x; drawdown 0.0668709444 (6.69%) < 25%; daily loss has no current field — latest `dailyChangePct` -0.000003869702596246478, far under 5%; open positions 2 ≤ 6; trades today 0 ≤ 20; latest order 5,070.14 IDR / 0.545% NAV < 20%. No hard limit observed breached.

## Trades today
`risk.tradesToday: 0` against the cap of 20; no fill dated today.

## Live trading and capital
The file shows IDR marks, desk-sourced orders, fills, `capital.amount` 1,000,000 IDR, NAV 933,129.06 IDR, realized PnL -63,738.22 IDR, fees 6,919.48 IDR, and a strategy note citing "paper_only". No broker, venue, funding, custody or settlement evidence appears: live execution and real capital cannot be verified from this snapshot.
