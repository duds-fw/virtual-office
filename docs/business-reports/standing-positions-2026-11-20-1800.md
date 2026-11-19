# Standing Positions — 2026-11-20 18:00

## Summary
**Nothing has changed.** All risk limits are within bounds and no positions require closing.

## Open Positions

| Symbol | Side | Units | Price (IDR) | Value (IDR) | % of NAV | Unrealised PnL (IDR) |
|--------|------|-------|-------------|-------------|----------|----------------------|
| AAPL   | buy  | 0.02179 | 6,433,622.30 | 140,194.68 | **15.02%** | -652.70 |

*NAV: 933,543.73 IDR | Cash: 793,349.05 IDR | Gross: 140,194.68 IDR*

## Risk Limit Check (all passing)

| Limit | Limit Value | Current | Status |
|-------|-------------|---------|--------|
| Max position (one instrument) | 20% of NAV | 15.02% | ✅ OK |
| Whole book gross exposure | 100% of NAV | 15.02% | ✅ OK |
| Leverage | 2x | 0.15× | ✅ OK |
| Max drawdown | 25% | 6.65% | ✅ OK |
| Daily loss (5%) | 5% | 0 trades today | ✅ OK |
| Max open positions | 6 | 1 position | ✅ OK |
| Max daily trades | 20 | 0 trades today | ✅ OK |
| One order notional | 20% of NAV | max 15.41% | ✅ OK |

## Promoted Strategy Check

- The AAPL position is held under `AAPL-trend-fast10-slow20`, which the desk re-validated and **promoted** at 2026-11-19 18:47:10 UTC (snapshot generatedAt 1795114030692) — sharpe 1.16 (floor 1), held-out sharpe 1.67 (floor 0.5), 40 trades (floor 30), 11 held-out trades (floor 10), drawdown 12.4% (ceiling 25%). The position therefore stands behind a promoted strategy, as the mandate requires.
- This corrects an earlier statement in this report, written from the pre-revalidation snapshot (generatedAt 1795112230680) which still showed the strategy in research status. No corrective close is required.

## Conclusion

No positions need to be closed. The book is well within all configured risk limits. Standing patrol is the correct action.