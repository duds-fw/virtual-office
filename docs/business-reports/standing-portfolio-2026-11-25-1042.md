# Standing portfolio patrol — 2026-11-25 10:42

Source: `business-snapshot.json`, `business-market.json`. Start capital: 1,000,000 simulated IDR.

## Book
- NAV 933396.1854083331; cash 933411.2827094197; gross 281307.4552336553; net -15.097301086614607 IDR.
- Realised P&L -63738.22499143033; feesPaid 6919.480564493683; drawdown 0.06660381459166692 (6.66%) vs unchanged 25% cap.
- Families: equities 140646.17896628432 (15.07% NAV); etfs 140661.27626737094 (15.07% NAV); gross 30.14% vs unchanged 100% cap.
- AAPL buy 0.02179093985297899 @ 6454342.03, value 140646.17896628432, fresh valueIdr/NAV 15.07%, unrealisedPnlIdr -201.20054166931698.
- GLD sell 0.023709775007278763 @ 5932628.05, value 140661.27626737094, fresh valueIdr/NAV 15.07%, unrealisedPnlIdr +4255.091505926049.

## Risk (one)
- Integrity: four `validation.result: "pass"` records also carry nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` OOS -0.9654707196133075 vs unchanged 0.5 floor; `XOM-trend-fast15-slow20` OOS -0.23576491161163227 vs 0.5; `XOM-trend-fast10-slow40` OOS 0.39893378993088324 vs 0.5 and 24 vs 30 trades; `JPM-mean_reversion-entry1-5-period10` Sharpe 0.5479202692391634 vs 1.
- demotedAt values in that order: 1794261521858, 1794468977279, 1794261521872, 1794977870840. Top-level `demotions: []` and `refusalCount: 0` disagree.
- Correct IDs: the 0.55 refusal is `JPM-mean_reversion-entry1-5-period10`; `XOM-trend-fast15-slow20` is XOM, not XLE.

## Opportunity (research only)
- `CL-mean_reversion-entry1-period10`: CL ret20d +0.07670608657914713 (last 99.24); CL is non-tradable (51 missing sessions, 30.7% missing). Research only, not a trade.

## Action
- Flag the four stale-pass records for reconciliation before any promotion reliance; no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
