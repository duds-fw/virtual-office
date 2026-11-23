# Standing Compliance Patrol — 2026-11-27 09:00

**Verdict: CLEAR** — all 8 hard limits validated, no orders refused, data integrity clear.

## Hard Limits Check

| Limit | Threshold | Current | Status |
|---|---|---|---|
| maxPositionPct | ≤20% | AAPL 14.66%, GLD 14.49% | **CLEAR** |
| maxGrossExposurePct | ≤100% | 29.15% | **CLEAR** |
| maxLeverage | ≤2x | 0.2915x | **CLEAR** |
| maxDrawdownPct | ≤25% | 7.00% | **CLEAR** |
| maxDailyLossPct | ≤5% | 0 trades today | **CLEAR** |
| maxOpenPositions | ≤6 | 2 positions | **CLEAR** |
| maxDailyTrades | ≤20 | 0 trades | **CLEAR** |
| maxOrderNotionalPct | ≤20% | 16.38% (largest order) | **CLEAR** |

## Order & Strategy Compliance

- **41 orders**, all `status: filled`; **42 fills**, all matching by `orderId`
- **No orders refuse promoted strategies** — XOM-trend-fast10-slow30 and GLD-momentum-lookback30-threshold0 are both promoted and executing
- **Orphan exit orders** identified (IWM-mean_reversion-entry1-5-period10, XOM-trend-fast30-slow40, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20) — executed as filled but reference non-promoted strategies; monitored but no active positions
- **Kill switch OFF** — `risk.killSwitch` = `false`
- **No `riskApproval` warnings** across any order

## Data Integrity

- `gaps`: `[]` (empty) in business-market.json
- 26 tradable / 28 total instruments; CL and GC non-tradable (data integrity exclusions, not book violations)
- Cash integrity verified: 928,351.29 IDR vs NAV 929,954.26 IDR

---
*Report generated from `/home/stocks/state/business-snapshot.json`.  
For questions or escalation, contact the compliance team.*