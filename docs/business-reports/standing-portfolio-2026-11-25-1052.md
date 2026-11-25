# Standing portfolio patrol — 2026-11-25 10:52

Sources: `state/business-snapshot.json` (1795603929867), `state/business-market.json` (1795603929854). Simulated book only.

## Book
- Start capital: 1,000,000 IDR simulated. NAV 933,396.19 IDR; cash 933,411.28 IDR.
- Gross 281,307.46 IDR (30.14% of NAV; cap 100%); net -15.10 IDR (0.00%); leverage 0.30 (cap 2).
- Realised P&L -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.66% (cap 25%). 2 open positions; 0 trades today (cap 20).

## Exposure by family (fresh valueIdr / account.nav)
- Equities — AAPL long: 140,646.18 IDR = 15.07% of NAV; unrealised -201.20 IDR.
- ETFs — GLD short: 140,661.28 IDR = 15.07% of NAV; unrealised +4,255.09 IDR.
- Net direction ≈ 0.00% of NAV (long and short offset).

## Risk — record integrity
- Four records have `validation.result: "pass"` alongside nested `validation.refused` and `demotedAt`; top-level `demotions: []` and `refusalCount: 0` disagree:
  - `JPM-mean_reversion-entry1-5-period10`: sharpe 0.55 < 1 floor; refused 10:52:09.585Z; demotedAt 1794977870840.
  - `XLE-trend-fast10-slow20`: OOS sharpe -0.97 < 0.5 floor; refused 10:52:09.598Z; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20`: OOS sharpe -0.24 < 0.5 floor; refused 10:52:09.638Z; demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40`: OOS sharpe 0.40 < 0.5 and 24 trades < 30 floor; refused 10:52:09.627Z; demotedAt 1794261521872.
- `decisions` records one CL `refused` for data integrity, but `refusals: []`; the stale pass field is not trustworthy for promotion.

## Opportunity — research only, not a trade
- `CL-mean_reversion-entry1-5-period10` (research): sharpe 2.36, OOS 2.55, DD 1.85%; 22 trades < 30 floor and 5 OOS < 10 floor, so validation fails. CL last 99.24, +7.67% 20d, +1.34% 1d; CL is non-tradable (51 missing sessions, 30.7% of expected). Observation only.

## Action inside mandate
- Hold both positions at target, place no order; log the four pass/refused contradictions for QA/desk correction and keep CL out of the tradable set.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
