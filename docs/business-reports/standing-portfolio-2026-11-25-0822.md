# Standing portfolio patrol — 2026-11-25 08:22

Source: `state/business-snapshot.json` (date 2026-11-25) and `state/business-market.json`. Simulated IDR.

## Book
- Start capital 1,000,000; NAV 933,396.19; cash 933,411.28 (short net).
- Gross 281,307.46 (30.14% NAV); net -15.10; leverage 0.3014; 2 open positions; 0 trades today.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66% (cap 25%).

## Exposure by family (valueIdr / account.nav, recomputed)
- equities / trend: AAPL buy 140,646.18 = 15.07% NAV; unrealised -201.20.
- etfs / momentum: GLD sell 140,661.28 = 15.07% NAV; unrealised +4,255.09.
- Each is under maxPositionPct 20%; gross under maxGrossExposurePct 100%.

## Risk — one
- Biggest integrity threat: strategy records say `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`.
  - `XLE-trend-fast10-slow20`: refused 2026-11-25T08:22:09.596Z, "out-of-sample sharpe -0.97 is below 0.5", demotedAt 1794261521858.
  - `JPM-mean_reversion-entry1-5-period10`: refused 08:22:09.581Z, "sharpe 0.55 is below 1", demotedAt 1794977870840.
  - `XOM-trend-fast10-slow40`: refused 08:22:09.625Z (OOS 0.40 < 0.5; 24 trades < 30), demotedAt 1794261521872.
- Top-level `demotions: []` and `refusalCount: 0` disagree with those records. Consumers trusting the pass flag can mis-rank strategies.
- ID check: the 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20`. `XOM-trend-fast15-slow20` (demotedAt 1794468977279, OOS -0.24) is XOM, not XLE.

## Opportunity — research only, not a trade
- `CL-mean_reversion-entry1-period10`: validation pass on 115 bars, Sharpe 1.19, OOS 4.87, 46 trades, 10 OOS trades, DD 9.2%; CL 99.24, +1.34% 1d, +7.67% 20d.
- CL is non-tradable: 30.7% of expected sessions missing (longest hole 3), decision "refused". No order eligible.
- Tradable study candidate only: `XMRUSD-mean_reversion-entry2-period30`, Sharpe 1.07, OOS 1.44, DD 23.6% against the 25% cap.

## Action inside mandate
- Flag the pass/refusal/demotion mismatch for QA correction; keep both target positions unchanged and place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
