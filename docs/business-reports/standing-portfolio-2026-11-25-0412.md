# Standing portfolio patrol — 2026-11-25 04:12

Start capital 1,000,000 simulated IDR; snapshot `generatedAt` 1795579929869.

## Book
- NAV 933,396.19 IDR; cash 933,411.28; gross 281,307.46 (30.14% NAV); net -15.10.
- Realised P&L -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.66% (cap 25%); leverage 0.30 (cap 2); 2 positions (cap 6); 0 trades today (cap 20).

## Exposure (fresh: valueIdr / account.nav)
- Equities 140,646.18 IDR = 15.07% NAV; ETFs 140,661.28 IDR = 15.07% NAV; other families 0.
- AAPL buy 0.02179094 @ 6,454,342.03 = 140,646.18 IDR, 15.07% NAV (cap 20%), unrealised -201.20 IDR; rule `AAPL-trend-fast10-slow20`.
- GLD sell 0.02370978 @ 5,932,628.05 = 140,661.28 IDR, 15.07% NAV (cap 20%), unrealised +4,255.09 IDR; rule `GLD-momentum-lookback30-threshold0`.

## Risk (one)
- Integrity threat: four records carry `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`.
- Example: `XLE-trend-fast10-slow20` notes claim OOS Sharpe 2.26; nested refusal at 2026-11-25T04:12:09.576Z says -0.97 below the 0.5 floor; `demotedAt` 1794261521858. `XOM-trend-fast10-slow40` refuses 0.40 < 0.5 and 24 < 30 trades.
- Top-level `refusals: []`, `refusalCount: 0`, `demotions: []` contradict those records and decision `CL-mean_reversion-entry1-period10` = `refused`. A stale pass could drive sizing.
- ID check: `XOM-trend-fast15-slow20` is an XOM rule, not XLE; the XLE rules are `XLE-trend-fast10-slow20` and `XLE-trend-fast10-slow30`.

## Opportunity (research only, not a trade)
- `XOM-trend-fast10-slow30` pass: Sharpe 1.16 (floor 1), OOS 0.675 (floor 0.5), 17 OOS trades (floor 10), drawdown 12.17% (cap 25%); XOM ret1d +0.85%, ret20d -12.05%. Research only.
- CL ret20d +7.67% but 115 bars, 51 missing sessions (30.7%) and a data-integrity refusal: CL is non-tradable.

## Action inside mandate
- Hold both positions, log the pass/refusal/demotion mismatch to desk QA, and place no order until records reconcile.

## Failures reported
- Pass records with nested refusals and demotions; empty top-level refusal/demotion lists; CL refusal absent from `refusals`.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
