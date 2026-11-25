# Standing portfolio patrol — 2026-11-25 10:32

Start capital 1,000,000 simulated IDR; NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10; realised P&L -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25.00%). 2 open positions, 0 trades today, kill switch off.

## Exposure (fresh: valueIdr / NAV)

- Equities: 140,646.18 IDR — 15.07% of NAV.
- ETFs: 140,661.28 IDR — 15.07% of NAV.
- AAPL buy: 140,646.18 IDR — 15.07% of NAV; unrealised -201.20.
- GLD sell: 140,661.28 IDR — 15.07% of NAV; unrealised +4,255.09.

## Risk

Four records — XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 — keep `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`. The 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20; XOM-trend-fast15-slow20 is XOM, not XLE.
Top-level `demotions: []` / `refusalCount: 0` disagree with those four records. Tightest unchanged cap: `maxPositionPct` 20%; observed AAPL 15.07%, GLD 15.07%.

## Opportunity (research only, not a trade)

XMRUSD-mean_reversion-entry2-period30: promoted, Sharpe 1.07, OOS 1.44 over 29 trades, drawdown 23.6% against the 25% cap — research only.
CL-mean_reversion-entry1-period10 shows Sharpe 1.19 / OOS 4.87, but CL is non-tradable (30.7% of expected sessions missing); no trade.
Market move, observation only: GLD ret20d -12.58% versus AAPL ret20d +2.01%.

## Action

Flag the four stale-pass records to desk QA for reconciliation; hold positions at target and place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
