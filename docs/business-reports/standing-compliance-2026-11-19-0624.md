# Standing Compliance Patrol Report
**Date:** 2026-11-19
**Report ID:** standing-compliance-2026-11-19-0624

## Orphaned Orders (strategies not promoted)

The following orders have strategies that are not currently promoted, resulting in "orphan exit" executions:

| Order ID | Symbol | Strategy ID | Reason |
|---|---|---|---|
| `ord_mwk6t684001` | XOM | `XOM-trend-fast30-slow40` | "orphan exit: strategy is not promoted" |
| `ord_mwe95qfj003` | GLD | `GLD-momentum-lookback30-threshold0` | "orphan exit: strategy is not promoted" |
| `ord_mwe95qen001` | NVDA | `NVDA-mean_reversion-entry1-period20` | "orphan exit: strategy is not promoted" |

**Count:** 3 orphaned orders

---

## Promoted Strategies (active, trading)

The following strategies are currently promoted and actively trading, based on recent order activity and promotion status:

| Strategy ID | Strategy Name | Last Promoted | Promoted By | Status |
|---|---|---|---|---|
| `IWM-mean_reversion-entry1-5-period10` | IWM mean reversion (5-period entry, 10-period) | 1795066165915 | quality_assurance | Active / Trading |
| `XOM-trend-fast10-slow30` | XOM trend 10/30 | 1793936094454 | quality_assurance | Demoted (OOS sharpe 0.34 < 0.5) |
| `XLE-trend-fast10-slow20` | XLE trend 10/20 | 1793847294308 | quality_assurance | Demoted (OOS sharpe -0.72 < 0.5) |

**Count:** 1 actively promoted strategy currently in trading use (IWM mean_reversion)

**Note:** Several previously promoted strategies (GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, XLE-trend-fast10-slow30) have been demoted due to failing promotion criteria (out-of-sample sharpe below 0.5, insufficient hit rate, or insufficient trade count).

---

## Summary of Compliance Status

- **Total orders analyzed:** 60 orders
- **Orphaned orders:** 3 (5.0%) — strategies not currently promoted
- **Promoted strategies in active trading:** 1 (IWM mean_reversion)
- **Previously promoted but demoted strategies:** 7 strategies removed from promotion queue due to failed criteria
- **Compliance concern:** 5.0% of orders executed against non-promoted strategies, indicating a need for strategy promotion review or risk approval process improvement
- **Risk exposure:** Orphaned orders still filled and settled; no open risk violations detected, but repeated orphan executions may signal stale strategy inventory

**Overall compliance status:** ⚠️ **PARTIAL** — Most orders use promoted strategies, but 3 orphaned orders executed against non-promoted strategies require attention. Recommend reviewing strategy promotion pipeline and ensuring desk-side executions are validated against current promoted strategy inventory before order execution.