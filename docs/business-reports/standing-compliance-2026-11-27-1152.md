# Standing compliance patrol — 2026-11-27 11:52

Source: `state/business-snapshot.json`.

## Events
No rejected orders: all recorded orders carry `status: filled` (latest `ord_mwu2xtwj001`, GLD sell). Top-level `refusals: []`, `refusalCount: 0`, `killSwitch: false`. Promotion refusals are recorded at strategy level (2026-11-27T03:52:09Z), reasons verbatim: "out-of-sample sharpe -1.14 is below 0.5"; "out-of-sample sharpe 0.31 is below 0.5"; "out-of-sample sharpe -0.36 is below 0.5"; "out-of-sample sharpe 0.02 is below 0.5"; "24 trades is below 30"; "sharpe 0.55 is below 1"; "9 out-of-sample trades is below 10". Desk decisions were all `skipped`: "already at target", "no entry signal". One demotion repeats the 0.31 refusal.

## Hard limits
NAV 933129.8688008938 IDR; AAPL 142113.81510858733 and GLD 142395.22901711328 (approval `postPositionPctOfNav` 0.15) vs 0.2 per instrument; gross 284509.0441257006 (max recorded `postGrossPctOfNav` 0.7495915880694515) vs 1.0 book; leverage 0.30489758568258585 vs 2; `drawdownPct` 0.06687013119910623 vs 0.25; latest approval `dailyChangePct` -0.000003869702596246478 (no current-day loss field; `realizedPnl` -63738.22499143033 is cumulative) vs 0.05; `openPositions` 2 vs 6; max recorded `orderPctOfNav` 0.1501351216094485 vs 0.2. None breached.

## Trades today
`risk.tradesToday` 0 vs cap 20.

## Live trading / real capital
The file shows capital 1000000 IDR, NAV/cash, filled orders and fills, and one note reading "paper_only". No broker account, funding, venue or confirmation field exists: live trading or real capital is not established here.
