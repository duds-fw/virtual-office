# Standing portfolio patrol — 2026-11-25 07:42 UTC

Sources: `state/business-snapshot.json`, `state/business-market.json` (generated 07:42:09 UTC). Simulated IDR book, kill switch off.

## Book

- Start capital: 1,000,000 IDR. NAV 933,396.19; cash 933,411.28; net -15.10.
- Gross 281,307.46 (30.14% of NAV); leverage 0.30; 2 open positions.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66% (cap 25%).
- Return from start: -6.66% (-66,603.81).

## Exposure by family (fresh: valueIdr / account.nav)

- Equities — AAPL long 0.02179094 units: 140,646.18 IDR = **15.07%** NAV; unrealised -201.20.
- ETFs — GLD short 0.02370978 units: 140,661.28 IDR = **15.07%** NAV; unrealised +4,255.09.
- Gross 30.14% of NAV; both positions below the 20% single-position cap.

## Risk — biggest integrity threat

- Four records carry `validation.result: "pass"` **and** nested `validation.refused` plus `demotedAt`:
  - `XLE-trend-fast10-slow20`: OOS Sharpe -0.97 vs 0.5 floor.
  - `XOM-trend-fast15-slow20`: OOS Sharpe -0.24 vs 0.5 floor.
  - `XOM-trend-fast10-slow40`: OOS Sharpe 0.40 vs 0.5 floor; 24 trades vs 30 floor.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 vs 1 floor.
- IDs checked against source: the 0.55 refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20`; the XOM record is `XOM-trend-fast15-slow20`, not XLE.
- Top-level `refusals: []`, `refusalCount: 0` and `demotions: []` contradict all four nested refusals and demotions.

## Opportunity — research only, not a trade

- `CL-mean_reversion-entry1-period10`: promoted record, Sharpe 1.19, OOS Sharpe 4.87 on 10 held-out trades, drawdown 9.17% (cap 25%). Research only: CL is **non-tradable** — 115 bars, 51 missing sessions (30.7%); no CL order.
- Market context: AAPL last 354.07 (+1.43% 1d, +2.01% 20d); GLD last 325.45 (-7.67% 5d).

## Action inside mandate

- Hold both positions (both already at target); log the four inconsistent validation records for QA reconciliation. No order placed.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
