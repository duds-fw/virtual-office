# Standing Portfolio Patrol — 2026-11-25 08:02

Sources: `state/business-snapshot.json` (1795593729847), `state/business-market.json` (1795593729829). Simulated IDR.

## Book

- Start capital: 1,000,000 IDR; NAV 933,396.19 IDR (−6.66% from start).
- Cash 933,411.28; gross 281,307.46 (30.14% NAV); net −15.10; leverage 0.30.
- Realised P&L −63,738.22; fees 6,919.48; drawdown 6.66%; open positions 2; tradesToday 0.

## Exposure (fresh: valueIdr / account.nav)

- Equities: 140,646.18 IDR — 15.07% NAV (AAPL).
- ETFs: 140,661.28 IDR — 15.07% NAV (GLD).
- AAPL buy 0.02179094 @ 6,454,342.03 = 140,646.18; 15.07%; unrealised −201.20.
- GLD sell 0.02370978 @ 5,932,628.05 = 140,661.28; 15.07%; unrealised +4,255.09.

## Risk (one)

- Tightest limit: `maxPositionPct` 0.20 (20%). AAPL and GLD each 15.07% = 75.34% of cap. Gross 30.14% of 100% cap, drawdown 6.66% of 25% cap, positions 2 of 6. No breach; killSwitch false.

## Opportunity (research only — not a trade)

- `XOM-trend-fast10-slow30` (promoted): OOS Sharpe 0.67 vs 0.50 floor, 17 OOS trades; XOM last 158.23, ret1d +0.85%, ret20d −12.05%, tradable. Research only, no order.
- CL is non-tradable: 51 missing sessions / 30.7% of expected; decision refused. `CL-mean_reversion-entry1-period10` is promoted but unusable.

## Failures / integrity

- Four records have `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`:
  - `XLE-trend-fast10-slow20`: OOS Sharpe −0.97 < 0.5; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20`: OOS Sharpe −0.24 < 0.5; demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40`: OOS Sharpe 0.40 < 0.5, 24 trades < 30; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 < 1; demotedAt 1794977870840.
- Top-level `refusals: []` / `refusalCount: 0` / `demotions: []` disagree with those nested refusals and demotions. Prior ticks mislabelled the 0.55 record as `AAPL-trend-fast10-slow20` and `XOM-trend-fast15-slow20` as XLE; ids above verified from the snapshot.

## Action (inside mandate)

- Hold both positions at target; log the ledger discrepancy for desk reconciliation; place no orders this tick.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
