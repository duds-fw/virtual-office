# Standing portfolio patrol — 2026-11-25 11:32

Start capital: 1,000,000 simulated IDR. Snapshot date 2026-11-25.

## Account

- NAV 933,396.19 IDR; cash 933,411.28 IDR.
- Gross 281,307.46 IDR (30.14% of NAV); net -15.10 IDR (~0.00% of NAV).
- Realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR; drawdown 6.66%; leverage 0.30x; 2 open positions; 0 trades today.

## Exposure (fresh valueIdr / nav)

- Equities: AAPL long 140,646.18 IDR = 15.07% of NAV; unrealised -201.20 IDR.
- ETFs: GLD short 140,661.28 IDR = 15.07% of NAV; unrealised +4,255.09 IDR.
- Cash 933,411.28 IDR = 100.00% of NAV; gross 30.14%, net ~0.00%.

## Risk — tightest limit

- Largest position 15.07% of NAV versus unchanged 20% cap. Gross 30.14% versus 100%, leverage 0.30x versus 2x, drawdown 6.66% versus 25%, 2 positions versus 6, daily trades 0 versus 20. No breach.

## Opportunity — research only, not a trade

- CL-mean_reversion-entry1-period10 is promoted: measured Sharpe 1.19, held-out 4.87 on 10 trades, drawdown 9.2%; CL ret20d +7.67%. CL is non-tradable (51/115 sessions missing, 30.7%), so no order is permitted.

## Action inside mandate

- Paper only: retain both target positions and cash, place no order this tick, and log the validation anomalies below for QA.

## Failures recorded honestly

- Four records have validation.result "pass" while carrying nested validation.refused and non-null demotedAt: XLE-trend-fast10-slow20 (OOS Sharpe -0.97), XOM-trend-fast15-slow20 (OOS -0.24), XOM-trend-fast10-slow40 (OOS 0.40, 24 trades), JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55).
- Top-level demotions: [] and refusalCount: 0 (refusals: []) disagree with those records.
- The 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20; the -0.24 refusal belongs to XOM-trend-fast15-slow20, not XLE.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
