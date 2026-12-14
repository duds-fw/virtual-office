# Standing Compliance Patrol — 2026-12-14 10:15

**Owner:** bdc (QA & Compliance) · **Snapshot:** state/business-snapshot.json (generated 2026-12-14)

## Summary

Clear. No order refusals recorded this patrol (`refusals: []`, `refusalCount: 0`). Risk kill switch is off. Account remains inside every configured limit.

## Risk posture (from snapshot.account / snapshot.risk)

- NAV 908,844.51 IDR; cash 1,047,469.32; gross 684,050.38; net −138,624.81; committed notional 688,787.13.
- Drawdown 9.12% vs 25% ceiling — pass.
- Leverage 0.76 vs 2.0 ceiling — pass.
- Gross exposure 75.3% vs 100% ceiling — pass.
- Open positions 5 of 6 maximum — pass.
- All 5 held positions sit at ~15% of NAV, under the 20% per-position cap.
- All filled orders carry `riskApproval.warnings: []`; `tradesToday: 0`.

## Orders

- 10 orders on record, all status `filled`; no rejected/cancelled orders, no approval warnings.

## Strategy promotions / demotions (compliance-relevant)

Promoted (8): GLD-momentum-lookback30-threshold0, GLD-momentum-lookback30-threshold0-02, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, MXNUSD-momentum-lookback30-threshold0, CAT-momentum-lookback40-threshold0, EEM-mean_reversion-entry1-period10.

Demotions (2), worth noting:
- XMRUSD-mean_reversion-entry2-period30 — demoted by desk-remeasurement: sharpe 0.93 below 1.
- GLD-momentum-lookback30-threshold0-02 — demoted by quality_assurance: out-of-sample sharpe 0.36 below 0.5.

## Verdict

No compliance exceptions this patrol: no refusals, kill switch off, all risk limits respected. Two strategy demotions recorded and reflected above. No action required beyond continued monitoring.
