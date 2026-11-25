# Standing portfolio patrol — 2026-11-25 09:42

Snapshot dated 2026-11-25; start capital 1,000,000 simulated IDR.

## Book
- NAV 933,396.19 IDR; cash 933,411.28; gross 281,307.46 (30.14% NAV); net -15.10 (-0.0016% NAV).
- Realised P&L -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.66%; 2 open positions; kill switch off.
- Exposure by family: equities 140,646.18 (15.07% NAV); ETFs 140,661.28 (15.07%); gross 30.14%.

## Open positions (% NAV = valueIdr / account.nav)
- AAPL buy 0.02179094 @ 6,454,342.03: 140,646.18 IDR = 15.07% NAV; unrealised -201.20.
- GLD sell 0.02370978 @ 5,932,628.05: 140,661.28 IDR = 15.07% NAV; unrealised +4,255.09.

## Limits: observed vs unchanged caps
- Position 15.07% vs unchanged 20%; gross 30.14% vs unchanged 100%; leverage 0.30 vs unchanged 2.00.
- Drawdown 6.66% vs unchanged 25%; daily loss -0.0016% vs unchanged 5%; trades today 0 vs unchanged 20; min notional 5,000 IDR.

## Risk: stale "pass" labels (biggest integrity threat)
- Four records show `validation.result: "pass"` with nested `validation.refused` and `demotedAt`; top-level `demotions: []`, `refusals: []`, `refusalCount: 0` disagree.
- JPM-mean_reversion-entry1-5-period10: refused sharpe 0.55 below floor 1 at 09:42:09.556Z; demotedAt 1794977870840.
- XLE-trend-fast10-slow20: refused OOS sharpe -0.97 below floor 0.5 at 09:42:09.569Z; demotedAt 1794261521858.
- XOM-trend-fast15-slow20: refused OOS sharpe -0.24 below floor 0.5 at 09:42:09.606Z; demotedAt 1794468977279.
- XOM-trend-fast10-slow40: refused OOS sharpe 0.40 below 0.5 and 24 trades below 30 at 09:42:09.593Z; demotedAt 1794261521872.

## Opportunity (research only, not a trade)
- CL last 99.24, ret20d +7.67%, but CL is non-tradable: 51 missing sessions (30.7% of expected); observe only.
- AAPL ret1d +1.43% at 354.07; GLD ret20d -12.58% — market context only.

## Action inside mandate
- Log the four contradictions for desk QA re-measurement; keep both promoted positions under watch; place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
