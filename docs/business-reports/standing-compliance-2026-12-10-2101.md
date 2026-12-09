# Standing Compliance Patrol — 2026-12-10 21:01

## Scope
Standing compliance patrol (task_8jb693). Source: `state/business-snapshot.json` (2026-12-10).

## Boundaries (confirmed)
- Live trading: OFF. Real capital: OFF. External publishing: OFF. Simulated book only.

## Orders / Refusals Review (recent)
- Last 5 orders: ord_mxfxk0h9001 AAPL buy filled (riskApproval present, backing AAPL-trend-fast10-slow20 promoted); ord_mxbb9tmy001 XMRUSD sell filled (risk-reducing orphan exit, reduceOnly true, riskApproval present); ord_mx9uqthk011 XMRUSD buy filled (backed, promoted); ord_mx9uqtga009 AAPL sell filled (reduceOnly, backed); ord_mx9uqtf0007 GLD sell filled (backed, promoted).
- All reviewed orders carry riskApproval with measured limits; open-risk orders have backingStrategy promotedAt/promotedBy. Reduce-only orphan exit correctly allowed without backing strategy.

## Limit / Control Check
- Kill switch: OFF. Drawdown 8.93% < 25%. Gross 30.2% < 100%. Leverage 0.303x < 2x. Single-name ~15% < 20%. Open positions 2/6. Trades today 0/20. No breach.

## Issues / Escalations
- None. No missing riskApproval, no unbacked open-risk order, no limit breach, no boundary violation.

## Recommendation
Clear. Continue standing compliance patrol next tick.
