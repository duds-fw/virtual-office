# Standing portfolio patrol — 2026-11-25 06:52 UTC

Sources: state/business-snapshot.json (1795589529876), state/business-market.json (1795589529865). Simulated IDR only.

## Book
- Start capital 1,000,000 IDR (simulated).
- NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25%).
- Leverage 0.3014; open positions 2; killSwitch false; tradesToday 0.

## Exposure (fresh: valueIdr / account.nav)
- Equities: AAPL long 140,646.18 = 15.07% NAV; unrealised -201.20.
- ETFs: GLD short 140,661.28 = 15.07% NAV; unrealised +4,255.09.
- Gross 30.14% NAV; cash 100.00% NAV (cash exceeds NAV by the 15.10 net short).

## Risk — one
- Tightest live limit: maxPositionPct 20%. AAPL 15.07% and GLD 15.07% each use 75.3% of that cap; 4.93 pp headroom. Looser: gross 30.14%/100%, leverage 0.30/2, DD 6.66%/25%, positions 2/6, daily trades 0/20.

## Opportunity — research only, not a trade
- GLD-momentum-lookback30-threshold0-02 (promoted): Sharpe 1.4127, held-out 1.0614, 92 trades / 23 held-out, DD 13.87%. Research only; GLD short already held via threshold0.
- CL-mean_reversion-entry1-period10 is promoted with held-out Sharpe 4.87, but CL is non-tradable: 51 missing sessions (30.7% of expected) over 115 bars. No CL order.

## Action inside mandate
- Hold both positions; place no order. Flag the validation-state inconsistencies below for desk reconciliation; this patrol changes no state.

## Failures / integrity
- Four records keep validation.result "pass" with nested validation.refused and a non-null demotedAt:
  - XLE-trend-fast10-slow20 — refused 06:52:09.598Z: OOS Sharpe -0.97 < 0.5; demotedAt 1794261521858.
  - XOM-trend-fast15-slow20 — refused 06:52:09.644Z: OOS Sharpe -0.24 < 0.5; demotedAt 1794468977279.
  - XOM-trend-fast10-slow40 — refused 06:52:09.630Z: OOS Sharpe 0.40 < 0.5 and 24 trades < 30; demotedAt 1794261521872.
  - JPM-mean_reversion-entry1-5-period10 — refused 06:52:09.585Z: Sharpe 0.55 < 1; demotedAt 1794977870840.
- Top-level "refusals": [], "refusalCount": 0 and "demotions": [] disagree with those four nested refusals and 10 non-null demotedAt values.
- ID corrections: the 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20. XOM-trend-fast15-slow20 is XOM (equities), not XLE.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
