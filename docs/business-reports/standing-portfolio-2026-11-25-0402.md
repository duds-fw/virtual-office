# Standing portfolio patrol — 2026-11-25 04:02

Simulated book; start capital 1,000,000 IDR. Sources: business-snapshot.json, business-market.json.

## Book
- NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10 IDR.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25%); leverage 0.30x (cap 2x).
- 2 open positions; 0 trades today; kill switch off.
- Fresh valueIdr / NAV: equities 15.07%, ETFs 15.07%, gross 30.14% (cap 100%), cash 100.00%.
- AAPL buy 0.02179094 @ 6,454,342.03 = 140,646.18 IDR = 15.07% NAV; unrealised -201.20 IDR.
- GLD sell 0.02370978 @ 5,932,628.05 = 140,661.28 IDR = 15.07% NAV; unrealised +4,255.09 IDR.

## Risk — validation integrity
- Four `pass` records carry nested `validation.refused` + `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.9655), `XOM-trend-fast15-slow20` (-0.2358), `XOM-trend-fast10-slow40` (0.3989 and 24<30 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.5479).
- Caps: Sharpe >=1, OOS >=0.5, trades >=30, OOS trades >=10, DD <=25%; refusals logged 04:02:09Z.
- Top-level `demotions: []`, `refusalCount: 0` disagree; `decisions` has one `action: "refused"` (CL).
- ID check: `XOM-trend-fast15-slow20` is XOM/equities; `XLE-trend-fast10-slow20` is the separate XLE/ETFs rule.

## Opportunity — research only, not a trade
- `XMRUSD-mean_reversion-entry2-period30`: Sharpe 1.07, OOS 1.44, 81/29 trades, DD 23.6% vs 25% cap; unheld.
- AAPL ret20d +2.01%, GLD ret20d -12.58%; no signal change.
- CL is non-tradable (30.7% sessions missing), so `CL-mean_reversion-entry1-period10` (OOS 4.87) is not actionable.

## Action
- Keep book/orders unchanged; flag the four stale pass records for desk re-measurement next tick.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
