# Standing compliance patrol — 2026-11-27 13:22 (`state/business-snapshot.json`)

## Events
All orders `filled`; `warnings: []`. Latest GLD sell: "GLD-momentum-lookback30-threshold0: target weight -1.00". Orphan exits: "orphan exit: strategy \"IWM-mean_reversion-entry1-5-period10\" is not promoted"; "orphan exit: strategy \"GLD-momentum-lookback30-threshold0\" is not promoted"; "orphan exit: strategy \"XOM-trend-fast30-slow40\" is not promoted"; "orphan exit: strategy \"NVDA-mean_reversion-entry1-period20\" is not promoted". No rejections; `refusals: []`, `refusalCount: 0`, `killSwitch: false`.

Failed/refused: "out-of-sample sharpe -1.14 is below 0.5"; "promotion refused: out-of-sample sharpe 0.31 is below 0.5" (demotion); "out-of-sample sharpe -0.36 is below 0.5"; "out-of-sample sharpe 0.02 is below 0.5"; "24 trades is below 30"; "sharpe 0.55 is below 1"; "9 out-of-sample trades is below 10"; "sharpe 0.57 is below 1; out-of-sample sharpe -0.63 is below 0.5"; "out-of-sample sharpe 0.21 is below 0.5"; "sharpe 0.89 is below 1"; "trades 22 < 30 (minTrades) and out-of-sample trades 6 < 10 (minOutOfSampleTrades)"; "minSharpe 0.8684228192094684 < 1".

## Hard limits
Instrument 0.15 NAV vs 0.20; book gross 285331.19010131055 IDR, last recorded postGrossPctOfNav 0.2962678051287789 vs 1.0; leverage 0.3057789149199403 vs 2; drawdown 0.0668709444010664 vs 0.25; open positions 2 vs 6; max recorded orderPctOfNav 0.1501351216094485 vs 0.20 — none breached. Daily loss: no current field; last dailyChangePct -0.000003869702596246478 vs 0.05 — no breach recorded, today unverified.

## Trades today
`risk.tradesToday: 0` vs cap 20.

## Live trading / real capital
Capital 1000000 IDR, NAV 933129.0555989336 IDR, filled orders/fills; no live venue/broker/real-capital field. "cleared the compliance policy: paper_only, tradable_instrument, validated". Live trading/real capital not evidenced.
