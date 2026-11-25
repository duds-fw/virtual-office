# Standing portfolio patrol — 2026-11-25 05:32

Simulated IDR book; sources: business-snapshot.json, business-market.json.

## Book
- Start 1,000,000; NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%; leverage 0.30; 2 positions.
- Family exposure (valueIdr/NAV, fresh): equities 140,646.18 = 15.07%; ETFs 140,661.28 = 15.07%; gross 30.14%.

## Open positions (% of NAV recomputed)
- AAPL buy, equities: 0.02179094 @ 6,454,342.03; value 140,646.18 = 15.07%; unrealised -201.20.
- GLD sell, ETFs: 0.02370978 @ 5,932,628.05; value 140,661.28 = 15.07%; unrealised +4,255.09.

## Risk
- Integrity: 4 records have validation.result "pass" plus nested validation.refused and demotedAt:
  - XLE-trend-fast10-slow20: OOS Sharpe -0.97, demotedAt 1794261521858.
  - XOM-trend-fast15-slow20: OOS Sharpe -0.24, demotedAt 1794468977279.
  - XOM-trend-fast10-slow40: OOS Sharpe 0.40, 24 < 30 trades, demotedAt 1794261521872.
  - JPM-mean_reversion-entry1-5-period10: Sharpe 0.55 < 1, demotedAt 1794977870840.
- Top-level demotions: [], refusals: [], refusalCount: 0 disagree with nested refusals and decisions (CL refused).
- Tightest live limit: position 15.07% vs 20% cap; gross 30.14% vs 100%, leverage 0.30 vs 2, drawdown 6.66% vs 25%, positions 2 vs 6.

## Opportunity — research only, not a trade
- CL last 99.24, ret1d +1.34%, ret20d +7.67%; CL-mean_reversion-entry1-period10: Sharpe 1.19, OOS 4.87 on 10 trades, DD 9.2%.
- CL non-tradable: 51 missing sessions (30.7% of expected); no order permitted.

## Identity check
- XOM-trend-fast15-slow20 is XOM 15/20, not XLE; XLE ids: XLE-trend-fast10-slow20, XLE-trend-fast10-slow30.

## Action
- Hold no-trade stance (AAPL/GLD at target, other signals skipped); flag the validation mismatch for desk reconciliation.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
