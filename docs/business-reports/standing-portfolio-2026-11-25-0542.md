# Standing portfolio patrol — 2026-11-25 05:42

Sources: business-snapshot.json + business-market.json. Simulated IDR book; read-only.

## Book
- Start 1,000,000 IDR. NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10.
- Realised -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25%); leverage 0.30x (cap 2).
- Open 2; trades today 0 (cap 20).

## Exposure (fresh valueIdr / NAV)
- Equities 140,646.18 = 15.07% (AAPL); ETFs 140,661.28 = 15.07% (GLD).
- AAPL buy 0.02179094 @ 6,454,342.03: 140,646.18 (15.07%), unrealised -201.20 [AAPL-trend-fast10-slow20].
- GLD sell 0.02370978 @ 5,932,628.05: 140,661.28 (15.07%), unrealised +4,255.09 [GLD-momentum-lookback30-threshold0].
- Gross 281,307.46 / NAV = 30.14%.

## Risk (one)
- Integrity: 4 records say validation.result=pass yet carry validation.refused + demotedAt:
  XLE-trend-fast10-slow20: OOS Sharpe -0.97 vs 0.50 floor;
  XOM-trend-fast15-slow20 (XOM, not XLE): -0.24 vs 0.50;
  XOM-trend-fast10-slow40: 0.40 vs 0.50, 24 vs 30 trades;
  JPM-mean_reversion-entry1-5-period10: Sharpe 0.55 vs 1.00.
- Top-level demotions: [] / refusalCount: 0 contradict those refusals and decision CL refusal.
- Tightest live cap: position 15.07% of 20%; gross 30.14% of 100%; drawdown 6.66% of 25%.

## Opportunity (research only; no trade)
- XMRUSD-mean_reversion-entry2-period30: OOS Sharpe 1.44, 29 trades, DD 23.6% vs 25%; XMR +4.77% 1d / -20.56% 20d.
- CL candidate research only: CL non-tradable (51 missing sessions = 30.7%; decision refused).

## Action
- Keep both at target, place no order, flag the 4 pass/refused records to desk/QE.

- Failures: NVDA non-tradable (31.5% move > 30% cap); stale demotedAt on promoted XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
