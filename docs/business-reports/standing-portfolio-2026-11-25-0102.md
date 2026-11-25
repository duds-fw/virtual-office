# Standing portfolio patrol — 2026-11-25 01:02

Sources: `state/business-snapshot.json`, `state/business-market.json` (both 2026-11-25; bars to 2026-11-23).

## Account

- Start capital: 1,000,000 IDR simulated.
- NAV: 928,144.25 IDR | Cash: 933,411.28 IDR.
- Gross: 282,488.57 IDR (30.44% NAV) | Net: -5,267.03 IDR (short GLD vs long AAPL).
- Realised P&L: -63,738.22 IDR | Fees paid: 6,919.48 IDR.
- Drawdown: 7.19% (cap 25.00%) | Leverage: 0.30 (cap 2.00).
- 2 open positions (cap 6) | 0 trades today (cap 20) | killSwitch false.

## Exposure

- Equities: AAPL buy 0.02179094 @ 6,360,935.76 = 138,610.77 IDR = **14.93% NAV**; unrealised -2,236.61.
- ETFs: GLD sell 0.02370978 @ 6,068,290.44 = 143,877.80 IDR = **15.50% NAV**; unrealised +1,038.57.
- Percentages are `valueIdr / account.nav` to two decimals; AAPL is 14.93%, not 14.94%.

## Risk — integrity threat

- Four records have `validation.result: "pass"` **and** nested `validation.refused` **and** `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20` (XOM, not XLE), `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`.
- Example: `XLE-trend-fast10-slow20` refused at 2026-11-25T01:02:09.555Z, "out-of-sample sharpe -0.75 is below 0.5" (measured -0.74656 vs floor 0.5), `demotedAt` 1794261521858, status `research`.
- Top-level `demotions: []` and `refusalCount: 0` disagree with those four nested refusals and with the `CL-mean_reversion-entry1-period10` decision "refused" (30.9% sessions missing; CL `tradable: false`).
- Tightest live limit: GLD short 15.50% NAV vs `maxPositionPct` 20.00%; AAPL 14.93% vs 20.00%. No breach.

## Opportunity — research only, not a trade

- Market move to 2026-11-23: QQQ +7.00% 1d while 20d -8.59%; SPY +4.71% 1d while 20d -5.63%. Broad rebound against a negative 20-day tape. Research only, not a trade.

## Action inside the mandate

- Hold AAPL and GLD at current targets under their promoted rules (`AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`); keep CL strategy paused on the data-integrity refusal; place no order this tick.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
