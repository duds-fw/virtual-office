Standing Compliance Patrol Report | 2026-11-24
Source: /home/stocks/state/business-snapshot.json

ORDERS WITHOUT PROMOTED STRATEGIES (4)
1. ord_mwq1q9c9009 (IWM sell) — orphan exit: IWM-mean_reversion-entry1-5-period10 not promoted
2. ord_mwk6t684001 (XOM sell) — orphan exit: XOM-trend-fast30-slow40 not promoted
3. ord_mwe95qfj003 (GLD buy) — orphan exit: GLD-momentum-lookback30-threshold0 not promoted
   ⚠ Strategy status "promoted" but order marks it unpromoted — state sync bug.
4. ord_mwe95qen001 (NVDA sell) — consistent: strategy "research", validation "fail".

LIMIT VIOLATIONS: NONE
All riskApproval measurements within limits: maxLeverage 2x (peak 0.75), maxGrossExposure 100% (peak 0.75), maxOpenPositions 6 (peak 5), maxDailyTrades 20, minNotionalIdr 5000.

DATA INTEGRITY ISSUES (3)
1. GLD-momentum-lookback30-threshold0: strategy "promoted" but 4 orders reference it as unpromoted.
2. XLE-trend-fast10-slow20: status "research" but has promotedAt; validation "pass" contradicts validation.refused ("OOS sharpe -0.75 below 0.5" vs notes saying criteria met). Status never updated after desk demotion (1794261521858).
3. XOM-trend-fast15-slow20: status "research" but has promotedAt. Validation "pass" notes OOS sharpe 0.6079 (above 0.5 floor), but validation.refused lists "-0.10 below 0.5". Mismatch indicates data defect.

STRATEGY PROMOTION / REFUSAL RECOMMENDATIONS
- XLE-trend-fast10-slow20: Already demoted. OOS sharpe -0.75 well below 0.5 floor. Keep demoted.
- XOM-trend-fast15-slow20: Reconcile discrepancy. If OOS sharpe 0.6079 is correct, consider promote. If -0.10 correct, keep demoted.
- NVDA-mean_reversion-entry1-period20: Keep "research" — most recent validation failed (sharpe 0.57 < 1, OOS sharpe -0.63 < 0.5).
- GLD-momentum-lookback30-threshold0: Maintain "promoted" — OOS sharpe 1.48 (floor 0.5).
- XOM-trend-fast10-slow30: Maintain "promoted" — validation pass (sharpe 1.16 floor 1, OOS sharpe 0.70 floor 0.5, 35 trades).
- XLE-trend-fast10-slow30: Keep "research" — OOS sharpe -1.34 well below floor.

Summary: 4 orphan orders (1 strategy-ref mismatch). 3 data integrity issues. No limit violations. 2 strategies need resolution (XLE-confirmed demoted; XOM pending reconciliation).