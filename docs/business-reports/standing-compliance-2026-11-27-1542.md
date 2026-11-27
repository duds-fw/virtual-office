# Standing compliance patrol — 2026-11-27 15:42

Source: `state/business-snapshot.json`, date 2026-11-27.

## Events
- Enumerated: 28 orders, 28 fills; all orders `filled`. `refusals: []`, `refusalCount: 0`, `killSwitch: false`.
- Five decisions `skipped`: "already at target" (GLD, AAPL, GLD-momentum-lookback30-threshold0-02); "no entry signal" (IWM, XMRUSD).
- Seven validation refusals (2026-11-27T07:42:09Z), verbatim: "out-of-sample sharpe -1.14 is below 0.5"; "out-of-sample sharpe 0.31 is below 0.5"; "out-of-sample sharpe -0.36 is below 0.5"; "out-of-sample sharpe 0.02 is below 0.5"; "24 trades is below 30"; "sharpe 0.55 is below 1"; "9 out-of-sample trades is below 10". Five more validations have `result: fail` (NVDA-mean_reversion-entry1-period20, JPM-mean_reversion-entry1-period30, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-5-period10, AUDUSD-momentum-lookback30-threshold0).

## Risk vs hard limits — no breach
- Instrument ≤20% NAV: GLD 142806.7086 IDR, AAPL 142524.4815 IDR; recorded `postPositionPctOfNav` 0.15.
- Book ≤100% NAV: gross 285331.1901 vs NAV 933129.0556 IDR.
- Leverage ≤2x: 0.3057789149. Drawdown ≤25%: 0.0668709444. Open positions ≤6: 2. Order ≤20% NAV: highest recorded `orderPctOfNav` 0.1501351216.
- Daily loss ≤5%: cannot be verified — no same-day loss field; historic `dailyChangePct` values in old approvals are not today's figure.

## Trades today
`risk.tradesToday` 0 of 20 allowed — within cap.

## Live trading / real capital
Only local records: capital 1000000 IDR, NAV 933129.0556 IDR, desk-sourced `ord_*`/`fil_*`, realizedPnl -63738.225, feesPaid 6919.48. A strategy note reads "cleared the compliance policy: paper_only, tradable_instrument, validated". No broker, funding or real-capital execution evidence in this file; live trading is not established.
