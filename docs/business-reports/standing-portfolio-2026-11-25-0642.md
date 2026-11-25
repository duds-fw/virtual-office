# Standing portfolio patrol — 2026-11-25 06:42

Source: `state/business-snapshot.json` (generatedAt 1795588929873) and `state/business-market.json` (1795588929848, bars to 2026-11-24). Simulated IDR.

## Book
- Start capital 1,000,000 IDR. NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66%; leverage 0.30; 2 open positions; 0 trades today.

## Exposure (fresh: valueIdr / NAV)
| Family | Symbol | Side | Value IDR | % NAV | Unrealised IDR |
|---|---|---|---:|---:|---:|
| equities | AAPL | buy | 140,646.18 | 15.07% | -201.20 |
| etfs | GLD | sell | 140,661.28 | 15.07% | +4,255.09 |
- Family totals: equities 15.07% of NAV; etfs 15.07%; gross 30.14%; net ~0.00%.

## Risk (one)
- Tightest limit: `maxPositionPct` 20% vs 15.07% in each leg — 75% of cap used; headroom 46,033.06 IDR (AAPL), 46,017.96 IDR (GLD). Gross 30.14% vs 100% cap, drawdown 6.66% vs 25%, kill switch off.

## Opportunity (research only — not a trade)
- `CL-mean_reversion-entry1-5-period10`: Sharpe 2.36, held-out 2.55, max DD 1.85%, but 22 trades / 5 held-out miss the 30 / 10 floors; validation `fail`, status `research`.
- CL is non-tradable: 51 missing sessions (30.7%), `tradable: false`; this tick refused it for data integrity. No order.

## Failures / integrity
- Four records show `validation.result: "pass"` with nested `validation.refused` **and** `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97), `XOM-trend-fast15-slow20` (OOS -0.24), `XOM-trend-fast10-slow40` (OOS 0.40, 24 trades), `JPM-mean_reversion-entry1-5-period10` ("sharpe 0.55 is below 1").
- The 0.55 refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20`; `XOM-trend-fast15-slow20` is XOM, not XLE; `XOM-trend-fast30-slow40` is XOM.
- Top-level `refusals: []`, `refusalCount: 0` and `demotions: []` contradict those nested refusals and demotions.

## Action inside mandate
- File this report and flag the counter mismatch for desk reconciliation; leave all promotion states as-is and keep CL refused on data integrity. No order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
