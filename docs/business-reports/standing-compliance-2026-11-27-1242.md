# Standing compliance patrol — 2026-11-27 12:42

Source: `state/business-snapshot.json` (2026-11-27).

## 1. Events
`refusals: []`, `refusalCount: 0`, `killSwitch: false`; all 28 orders `filled`, all risk `warnings` empty. Five desk decisions `skipped` — "already at target" (GLD, AAPL, GLD-02), "no entry signal" (IWM, XMRUSD). Promotion refusals at 04:42:09Z, verbatim: XLE-f10-s20 "out-of-sample sharpe -1.14 is below 0.5"; XOM-f10-s30 "out-of-sample sharpe 0.31 is below 0.5"; XOM-f15-s20 "out-of-sample sharpe -0.36 is below 0.5"; XOM-f10-s40 "out-of-sample sharpe 0.02 is below 0.5", "24 trades is below 30"; JPM-mr1.5-p10 "sharpe 0.55 is below 1"; CL-mr1-p10 "9 out-of-sample trades is below 10". Demotion: "promotion refused: out-of-sample sharpe 0.31 is below 0.5". Five further `validation: fail` strategies stay research-only.

## 2. Hard limits
NAV 933129.0555989336 IDR; gross 285331.19010131055; leverage 0.3057789149199403. Largest position GLD 142806.70860589834 (approval postPositionPctOfNav 0.15) < 0.20; gross < 100% NAV, leverage < 2x; drawdownPct 0.0668709444010664 < 0.25; latest dailyChangePct -0.000003869702596246478, worst recorded -0.04851372589834912, both inside 5%; openPositions 2 <= 6; last order 5070.136014965214 (orderPctOfNav 0.005452048373114957) <= 20% NAV. None breached.

## 3. Trades today
0 of 20 (`risk.tradesToday`).

## 4. Live trading / real capital
File states capital.amount 1000000 IDR, cash 933411.2827094197, fills with `currency: USD` and `priceIdr`, orders source "desk", one note "paper_only". No broker, venue, account ID or live-mode field — live execution and real capital are not evidenced here.
