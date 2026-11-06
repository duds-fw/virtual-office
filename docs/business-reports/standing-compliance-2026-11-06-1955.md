# Standing Compliance Report — 2026-11-06 19:55

## Risk limits (all within policy)

- kill switch: false
- drawdown: 6.49% of 25% max
- leverage: 0.7498 of 2.0 max
- gross exposure: 74.98% of 100% max
- open positions: 5 of 6 max
- daily trades: 2 of 20 max
- max single position ~15.5% of NAV vs 20% cap
- All 10 orders carry riskApproval with empty warnings.

## Strategy-validation exceptions (worth noting)

Live positions backed by **promoted** strategies whose recorded out-of-sample Sharpe sits below the 0.5 promotion floor, and whose recorded validation evidence does not reconcile with the metrics on file:

1. **XLE** position — backed by `XLE-trend-fast10-slow20`, promoted, OOS Sharpe **-0.108** (negative). Validation note claims "OOS Sharpe 2.2572577440528554" vs recorded -0.10824556811446419.
2. **XOM** position — backed by three promoted strategies, all below floor:
   - `XOM-trend-fast10-slow30`: OOS Sharpe 0.183 (recorded -1.506752378684001; note claims "measured XOM-trend-fast10-slow30 clears all five office criteria").
   - `XOM-trend-fast15-slow20`: OOS Sharpe 0.318 (validation note claims "OOS Sharpe 0.6079 on 19 trades"; recorded metrics show 0.31806699096543206).
   - `XOM-trend-fast10-slow40`: OOS Sharpe 0.341 (validation note claims pass; recorded 0.3408204508131043).
3. Each of the four above carries a promoted-strategy note stating "out-of-sample sharpe X is below 0.5", documenting promotion of a strategy that did not clear the stated 0.5 OOS floor.

Compliant promotions (OOS Sharpe ≥ 0.5): GLD-momentum (0.738), NVDA-mean_reversion (0.738), IWM-mean_reversion (1.303), JPM-mean_reversion (1.663) — JPM correctly skipped today (below notional floor).

## Refusal / action items

No explicit refusals recorded in `decisions` this run except `JPM-mean_reversion-entry1-period30` (below notional floor, expected). `promotions` array empty — no new promotions attempted. Standing risk healthy. Recommend reconciling validation evidence vs recorded metrics and either demoting the four sub-floor strategies or re-running out-of-sample validation before further live sizing; do not reject this draft as it is informational only.
