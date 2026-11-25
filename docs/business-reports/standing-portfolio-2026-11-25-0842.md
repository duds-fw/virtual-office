# Standing portfolio patrol — 2026-11-25 08:42

Source: `state/business-snapshot.json`, `state/business-market.json` (read-only).

## Book

- Start capital: 1,000,000 simulated IDR.
- NAV 933,396.19 | cash 933,411.28 | gross 281,307.46 (30.14% NAV) | net -15.10 | leverage 0.30.
- Realised P&L -63,738.22 | fees 6,919.48 | drawdown 6.66% (cap 25%). Open positions 2; trades today 0.

## Exposure (fresh: valueIdr / account.nav)

- Family equities: 140,646.18 IDR = 15.07% NAV.
- AAPL buy 0.02179094 @ 6,454,342.03; value 140,646.18 = 15.07% NAV; unrealised -201.20 IDR.
- Family etfs: 140,661.28 IDR = 15.07% NAV.
- GLD sell 0.02370978 @ 5,932,628.05; value 140,661.28 = 15.07% NAV; unrealised +4,255.09 IDR.

## Risk (one: integrity, not a limit breach)

- Four records show `validation.result: "pass"` with nested `validation.refused` and `demotedAt`:
  - `XLE-trend-fast10-slow20`: refused 08:42:09.589Z, OOS Sharpe -0.97 vs 0.5 floor; demoted 1794261521858.
  - `XOM-trend-fast15-slow20`: refused 08:42:09.636Z, OOS Sharpe -0.24 vs 0.5; demoted 1794468977279.
  - `XOM-trend-fast10-slow40`: refused 08:42:09.623Z, OOS Sharpe 0.40 vs 0.5 and 24 trades vs 30; demoted 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10`: refused 08:42:09.575Z, Sharpe 0.55 vs floor 1 (measured 0.54792); demoted 1794977870840.
- Top-level `demotions: []`, `refusalCount: 0`, `refusals: []` contradict all four; CL's top-level "refused" decision is also absent from `refusals`.
- ID check: the 0.55-Sharpe refusal belongs to JPM, not `AAPL-trend-fast10-slow20`; `XOM-trend-fast15-slow20` is XOM, not XLE.
- Live caps are clear: position 15.07% vs 20%, gross 30.14% vs 100%, leverage 0.30 vs 2, drawdown 6.66% vs 25%.

## Opportunity (research only — not a trade)

- `XMRUSD-mean_reversion-entry2-period30`: promoted, validation pass; Sharpe 1.07, OOS Sharpe 1.44 on 29 OOS trades, max drawdown 23.6% vs 25% cap. Research only; no position opened.
- `CL-mean_reversion-entry1-period10` reports OOS Sharpe 4.87, but CL is non-tradable: 30.7% of expected sessions missing (51 missing, 115 bars). Excluded.

## Action

- Hold both positions inside the 20% single-name cap; place no order; flag the validation-ledger mismatch for desk repair.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
