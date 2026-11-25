# Standing portfolio patrol — 2026-11-25 11:22

Source: `state/business-snapshot.json`, `state/business-market.json`. Simulated IDR only.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19 IDR (-6.66% vs start); cash 933,411.28 IDR; net -15.10 IDR.
- Gross 281,307.46 IDR = 30.14% of NAV; leverage 0.30x; 2 open positions; tradesToday 0.
- Realised P&L -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.66%.

## Exposure (fresh: valueIdr / account.nav)
- Equities: AAPL 140,646.18 IDR = 15.07% NAV; long 0.02179094 units @ 6,454,342.03; unrealised -201.20 IDR.
- ETFs: GLD 140,661.28 IDR = 15.07% NAV; short 0.02370978 units @ 5,932,628.05; unrealised +4,255.09 IDR.
- Cash = 100.00% NAV; gross = 30.14%; no other family exposure.

## Risk — integrity threat
- Caps unchanged: position 20%, gross 100%, leverage 2x, drawdown 25%, daily loss 5%, positions 6, trades 20. Observed 15.07% max position, 30.14% gross, 0.30x, 6.66% drawdown, 0 trades, 2 positions — inside caps.
- `XLE-trend-fast10-slow20`: `validation.result: "pass"` alongside nested `validation.refused` (OOS Sharpe -0.97 < 0.5) and `demotedAt: 1794261521858`. Same pattern: `XOM-trend-fast15-slow20` (-0.24), `XOM-trend-fast10-slow40` (0.40; 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 < 1).
- Top-level `demotions: []` and `refusalCount: 0` (`refusals: []`) disagree with those four nested refusals and demotion timestamps.
- Data integrity: NVDA 31.5% move on 2026-11-23 exceeds 30% cap → non-tradable; GC 0 bars; CL 51 missing sessions (30.7%) → desk refused.

## Opportunity — research only, not a trade
- `XMRUSD-mean_reversion-entry2-period30` (`promoted`): Sharpe 1.07 vs floor 1, OOS 1.44 vs 0.5, 81/29 trades vs 30/10, drawdown 23.6% vs 25% ceiling.
- CL non-tradable (30.7% sessions missing); `CL-mean_reversion-entry1-period10` (Sharpe 1.19, OOS 4.87) research only.

## Action inside mandate
- Flag the four pass-with-refused records for desk reconciliation; hold both positions (15.07% each vs 20% cap) and place no order (tradesToday 0 vs cap 20).

## ID check
- 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20` (pass, `demotedAt: null`).
- `XOM-trend-fast15-slow20` is XOM; XLE ids are `XLE-trend-fast10-slow20` and `XLE-trend-fast10-slow30`.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
