# Standing portfolio patrol — 2026-11-25 06:22

Sources: snapshot 1795587729860 / market 1795587729835. Simulated IDR only.

## Book
- Start 1,000,000 IDR; NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% NAV); net -15.10; leverage 0.30x.
- Realised -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25%); net vs start -66,603.81; 2 positions; tradesToday 0; kill switch off.

## Exposure (fresh valueIdr / NAV)
- Equities: AAPL buy 0.02179094u, 140,646.18 IDR, 15.07% NAV, unrealised -201.20.
- ETFs: GLD sell 0.02370978u, 140,661.28 IDR, 15.07% NAV, unrealised +4,255.09.
- Net directional -15.10 IDR (~0.00% NAV); gross 30.14%; position cap 20%, 15.07% used (75.3% of cap).

## Risk — validation integrity
- `XLE-trend-fast10-slow20`: `validation.result: "pass"` plus `validation.refused` (OOS Sharpe -0.97 < 0.5) and `demotedAt: 1794261521858`.
- `XOM-trend-fast15-slow20` (XOM, not XLE): `pass` + `refused` (OOS -0.24 < 0.5), `demotedAt: 1794468977279`.
- `XOM-trend-fast10-slow40`: `pass` + `refused` (OOS 0.40 < 0.5; 24 < 30 trades), `demotedAt: 1794261521872`.
- `JPM-mean_reversion-entry1-5-period10`: `pass` + `refused` (Sharpe 0.55 < 1), `demotedAt: 1794977870840`; not AAPL.
- `AAPL-trend-fast10-slow20` has no refusal; the promoted XOM id is `XOM-trend-fast10-slow30` (OOS 0.67).
- Top-level `demotions: []` / `refusalCount: 0` contradict these four nested refusals; floors: Sharpe 1, OOS 0.5, 30 trades.

## Opportunity — research only, not a trade
- XMRUSD last 509.56, +4.77% 1d, +2.41% 5d, -20.56% 20d, tradable; `XMRUSD-mean_reversion-entry2-period30` promoted (OOS Sharpe 1.44, 29 trades, DD 23.6% vs 25% cap).
- CL last 99.24, +7.67% 20d, but non-tradable: 30.7% sessions missing (51/115 bars); desk decision refused. Research only.

## Action
- Report-only: hold AAPL/GLD at target weights ("already at target"); flag the four pass-with-refused records and counter mismatch to desk/QA; no order placed.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
