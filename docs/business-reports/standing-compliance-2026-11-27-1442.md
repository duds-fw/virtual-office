# Standing compliance patrol — 2026-11-27 14:42

Source: `state/business-snapshot.json`.

## Orders, refusals, kill switch
Kill switch `false`. Every recorded order is `filled`; no rejected order, and all `riskApproval.warnings` are empty. Reasons verbatim include "GLD-momentum-lookback30-threshold0: target weight -1.00" and "orphan exit: strategy \"IWM-mean_reversion-entry1-5-period10\" is not promoted". `refusals: []`, `refusalCount: 0`; five decisions skipped ("no entry signal" / "already at target"). Failed checks are recorded, not hidden: XLE-fast10-slow20 "out-of-sample sharpe -1.14 is below 0.5"; XOM-fast10-slow30 "out-of-sample sharpe 0.31 is below 0.5"; XOM-fast15-slow20 "out-of-sample sharpe -0.36 is below 0.5"; XOM-fast10-slow40 "out-of-sample sharpe 0.02 is below 0.5", "24 trades is below 30"; JPM-entry1-5-period10 "sharpe 0.55 is below 1"; CL-entry1-period10 "9 out-of-sample trades is below 10".

## Hard limits — observed vs limit
Largest recorded position 0.1500450135040512 vs 0.2; gross exposure 0.7495915880694515 vs 1 (account gross 285331.19010131055 IDR, NAV 933129.0555989336 IDR); leverage 0.3057789149199403 vs 2; drawdown 0.0668709444010664 vs 0.25; worst recorded dailyChangePct -0.04851372589834912 vs 0.05; open positions 2 vs 6; largest single order 0.1500450135040512 of NAV vs 0.2. No limit breach shown.

## Trades today
`risk.tradesToday: 0` of the 20/day cap.

## Live trading / real capital
Capital is recorded as 1000000 IDR, with fills priced in IDR; the only paper reference is one strategy note reading "cleared the compliance policy: paper_only, tradable_instrument, validated". No broker connection, live routing, or funding evidence appears, so live real-capital trading is not supported by this file.
