# Standing portfolio patrol — 2026-11-25 05:22

Source: `state/business-snapshot.json`, `state/business-market.json`. Simulated IDR book.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19; cash 933,411.28.
- Gross 281,307.46 (30.14% NAV, cap 100%); net -15.10; leverage 0.30x (cap 2x).
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25%).
- Open positions 2; trades today 0; kill switch off.

## Exposure (fresh valueIdr / NAV)
- Equities 140,646.18 — 15.07% NAV (AAPL).
- ETFs 140,661.28 — 15.07% NAV (GLD short).
- Other families 0.00%. Tightest cap used: position 15.07% of 20%.
- AAPL buy 0.02179094 @ 6,454,342.03 = 140,646.18 (15.07%); unrealised -201.20 IDR.
- GLD sell 0.02370978 @ 5,932,628.05 = 140,661.28 (15.07%); unrealised +4,255.09 IDR.

## Risk — integrity (one)
- Four records show `validation.result: "pass"` with nested `validation.refused` at 2026-11-25T05:22:09Z and `demotedAt`:
  - `XLE-trend-fast10-slow20`: OOS Sharpe -0.97 < 0.5 floor.
  - `XOM-trend-fast15-slow20`: OOS Sharpe -0.24 < 0.5 floor (XOM/equities, not XLE).
  - `XOM-trend-fast10-slow40`: OOS Sharpe 0.40 < 0.5; 24 trades < 30 floor.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 < 1 floor.
- Top-level `demotions: []` and `refusalCount: 0` contradict these nested records.

## Opportunity — research only, not a trade
- `CL-mean_reversion-entry1-period10` promoted: Sharpe 1.19, OOS 4.87, 46 trades (10 OOS), maxDD 9.2%; floors 1/0.5, 30/10, cap 25%.
- CL is non-tradable: 51 sessions missing (30.7%), 115 bars; no execution.

## Action inside mandate
- Hold both positions at target; place no order, and log the four contradictory records for desk follow-up.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
