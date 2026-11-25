# Standing Compliance Patrol — 2026-11-26 05:00

**Verdict: CLEAR** — all hard limits validated, open positions backed by promoted strategies, no orders placed, no order refusals.

Sources: `/home/stocks/state/business-snapshot.json` (dated 2026-11-26).

## Hard Limits Check

| Limit | Threshold | Current | Status |
|---|---|---|---|
| maxPositionPct | ≤20% | AAPL 15.07%, GLD 15.07% | **CLEAR** |
| maxGrossExposurePct | ≤100% | 30.14% | **CLEAR** |
| maxLeverage | ≤2x | 0.30x | **CLEAR** |
| maxDrawdownPct | ≤25% | 6.66% | **CLEAR** |
| maxDailyLossPct | ≤5% | 0 trades today, daily change ~0.00% | **CLEAR** |
| maxOpenPositions | ≤6 | 2 positions | **CLEAR** |
| maxDailyTrades | ≤20 | 0 trades today | **CLEAR** |
| maxOrderNotionalPct | ≤20% | ~15.07% (largest order) | **CLEAR** |

## Positions vs Promoted Strategies

- Open positions (2): AAPL buy ← AAPL-trend-fast10-slow20 (**promoted**, QA, validation pass); GLD sell ← GLD-momentum-lookback30-threshold0 (**promoted**, out-of-sample validation).
- Both legs ≈15.07% of NAV, inside the 20% single-instrument cap; gross exposure 30.14% of NAV ≤100%.

## Orders & Refusals

- Kill switch OFF — `risk.killSwitch` = `false`.
- No orders placed this patrol; `refusals` empty, `refusalCount` 0.
- Research decision refusal on record: CL-mean_reversion-entry1-period10 — data integrity (30.7% of expected sessions missing).

## Data Integrity

- All fills reconcile with orders; orphan exits reference historical strategies, no active positions remain.

## Action

Place no order. Next patrol at next scheduled intake.

Simulated capital: 1,000,000 IDR; NAV 933,396.19; realised P&L -63,738.22; fees paid 6,919.48.

---

*Report generated from `/home/stocks/state/business-snapshot.json`.*
