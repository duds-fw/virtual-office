# Standing portfolio patrol — 2026-11-25 23:12

Source: `state/business-snapshot.json`, `state/business-market.json` (2026-11-25). Simulated IDR.

## Account
- Start 1,000,000 IDR; NAV 928,144.25 (-7.19%); cash 933,411.28 (100.57% of NAV).
- Gross 282,488.57 (30.44%); net -5,267.03 (-0.57%); leverage 0.3044; realised P&L -63,738.22; fees 6,919.48; drawdown 7.19%.
- 2 open positions; 0 trades today.

## Exposure by family
- Equities: AAPL long 138,610.77 = 14.93% of NAV; unrealised -2,236.61.
- ETFs: GLD short 143,877.80 = 15.50%; unrealised +1,038.57. Other families: none.

## Risk — integrity threat, not a limit breach
- Limits hold: position 15.50% / 20%; gross 30.44% / 100%; leverage 0.3044 / 2; drawdown 7.19% / 25%; net day -0.57% / 5%; 2 positions / 6; 0 trades / 20.
- `validation.result: "pass"` coexists with `validation.refused` and `demotedAt` on four research records: `XOM-trend-fast15-slow20` (refused OOS -0.10; demoted 1794468977279), `XLE-trend-fast10-slow20` (OOS -0.75; 1794261521858), `XOM-trend-fast10-slow40` (OOS 0.32, 24 trades; 1794261521872), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55; 1794977870840).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those fields and with decision CL: refused (30.9% sessions missing).
- Market corroboration: CL 114 bars / 51 missing, not tradable; NVDA not tradable (31.5% move vs 30%); GC no cached series.

## Opportunity — research only, not a trade
- `XMRUSD-mean_reversion-entry2-period30`: promoted, validation pass; Sharpe 1.07, held-out 1.44, 81 trades / 29 held-out, drawdown 23.6% vs 25% cap. XMRUSD tradable, 722 bars, 20d -22.78%.
- Observation only: no signal, order or sizing derived.

## Action inside mandate
- Send the pass/refused/demoted and counter mismatch to desk QA; trust nested records, not `refusalCount`; place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
