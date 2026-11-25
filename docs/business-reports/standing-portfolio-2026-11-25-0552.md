# Standing portfolio patrol — 2026-11-25 05:52

Sources: `state/business-snapshot.json`, `state/business-market.json`. Simulated book only.

## Book
- Start capital: 1,000,000 IDR (simulated).
- NAV 933,396.19 IDR; cash 933,411.28 IDR; net -15.10 IDR.
- Gross 281,307.46 IDR (30.14% of NAV); leverage 0.30x; 2 open positions.
- Realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR; drawdown 6.66% (cap 25%).

## Exposure (fresh: valueIdr / account.nav)
- Equities: AAPL 140,646.18 IDR = 15.07% of NAV (long, unrealised -201.20 IDR).
- ETFs: GLD 140,661.28 IDR = 15.07% of NAV (short, unrealised +4,255.09 IDR).
- Tightest live limit: 20% per-position cap vs 15.07% used (~46,018 IDR headroom); gross 30.14% vs 100% cap, 2 vs 6 positions, 0 vs 20 daily trades, kill-switch off.

## Risk — validation integrity
- Four strategies carry `validation.result: "pass"` **and** nested `validation.refused` at 05:52:09Z with `demotedAt`:
  - `XLE-trend-fast10-slow20`: OOS Sharpe -0.97 vs floor 0.5; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20`: OOS Sharpe -0.24 vs floor 0.5; demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40`: OOS Sharpe 0.40 vs 0.5; 24 trades vs floor 30; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 vs floor 1; demotedAt 1794977870840.
- Yet top-level `demotions: []`, `refusals: []` and `refusalCount: 0`, while `decisions` records a CL refusal. Stale passes could be read as tradable.

## Opportunity — research only, not a trade
- `CL-mean_reversion-entry1-period10`: promoted with validation pass; Sharpe 1.19, OOS Sharpe 4.87 on 10 trades, drawdown 9.17%; CL last 99.24, +1.34% 1d, +7.67% 20d.
- CL is non-tradable: 51 missing sessions (30.7% of expected), longest hole 3, `tradable: false`; desk decision is `refused` for data integrity. No order.

## Actions and ID check
- Inside mandate: keep patrol read-only and escalate the four contradictory pass/refused records to desk/QA; hold positions and zero orders until corrected.
- IDs verified from file: `XOM-trend-fast15-slow20` is XOM/equities, not XLE; XLE rules are `XLE-trend-fast10-slow20` and `XLE-trend-fast10-slow30`.
- All seven decisions are skipped/refused; `tradesToday: 0`; no signal to act on.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
