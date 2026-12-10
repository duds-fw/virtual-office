# Standing Compliance Patrol — 2026-12-10 11:49

Source: `/home/stocks/state/business-snapshot.json`.

## Orders / refusals reviewed
- Reviewed last 10 orders (all `filled`, source `desk`, all carry `riskApproval` with measured limits). No rejected orders in the rejected tail.
- Sampled approvals confirm: reduce-only orders marked `reduceOnly: true`; opening orders checked `dailyChangePct`, `orderPctOfNav`, `postGrossPctOfNav`, `postLeverage`, `postOpenPositions`, `tradesToday` against limits. No approval shows a limit breach.

## Limits observed (from snapshot)
- Max position 20% NAV, max gross 100%, max leverage 2x, max drawdown 25%, max daily loss 5%, max open positions 6, max daily trades 20, min notional 5,000 IDR, max order notional 20% NAV. Kill switch off.

## Verdict
- **Clear.** No unapproved order, no rejection anomaly, no limit breach visible in the snapshot. Standing note: 27/29 instruments flagged integrity-not-OK in market data — compliance should treat any new order on a suspicious instrument as requiring explicit data-integrity sign-off per desk policy.
