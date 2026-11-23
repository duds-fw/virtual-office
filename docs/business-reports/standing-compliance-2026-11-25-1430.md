# Standing Compliance Patrol - 2026-11-25 14:30

Source: /home/stocks/state/business-snapshot.json (generatedAt 1795458729589).

**Verdict: CLEAR.** No risk limit breaches, no refused orders, no escalations.

## Hard limits — all UNCHANGED (no limit loosened)

| Limit (source field / configured value) | Measured (source) | Status |
|---|---|---|
| One instrument ≤20% NAV (`maxPositionPct` 0.2) | largest position 15.01% NAV (AAPL at 15.00%, GLD at 15.00%) | UNCHANGED — within |
| Whole book ≤100% NAV (`maxGrossExposurePct` 1) | `account.gross` 271,052.81 / NAV 929,954.26 = 29.14% | UNCHANGED — within |
| Leverage ≤2x (`maxLeverage` 2) | `account.leverage` 0.2915 (29.15%) | UNCHANGED — within |
| Drawdown ≤25% (`maxDrawdownPct` 0.25) | `account.drawdownPct` 0.0701 (7.01%) | UNCHANGED — within |
| Daily loss ≤5% (`maxDailyLossPct` 0.05) | latest measured dailyChangePct range -0.51% to +0.39% | UNCHANGED — within |
| ≤6 open positions (`maxOpenPositions` 6) | `account.openPositions` 2 | UNCHANGED — within |
| ≤20 trades/day (`maxDailyTrades` 20) | `risk.tradesToday` 0 | UNCHANGED — within |
| One order ≤20% NAV (`maxOrderNotionalPct` 0.2) | largest order notional 152,374.02 / NAV 929,954.26 = 16.39% (ord_mw0eheuq001 GLD) — all orders ≤15.01% | UNCHANGED — within |

## Desk decisions / risk approval

All 27 orders in the snapshot carry `source` "desk", `status` "filled", and `riskApproval.warnings` empty `[]` — no risk-approval violation. No rejected or refused orders in the snapshot. Every order has `riskApproval.measured.orderPctOfNav` ≤ 15.01%, well under the 20% ceiling. No `warnings` arrays are populated.

**Open strategy note:** Several strategies remain in "research" status (XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast15-slow20, NVDA-mean-reversion-entry1-period20). XLE-trend-fast10-slow20 was initially validated pass but later refused due to out-of-sample Sharpe -0.75 below the 0.5 floor; XOM-trend-fast15-slow20 similarly refused (OOS Sharpe -0.10 below 0.5). NVDA-mean-reversion-entry1-period20 validation result is "fail" (sharpe 0.57 below 1, OOS sharpe -0.63 below 0.5). These do not constitute current compliance violations but represent pending revalidation.

## Kill switch

`risk.killSwitch` is `false` (off). `tradesToday` is 0 (off). No kill-switch file present.

## Summary of findings

- All 27 orders filled, all risk approvals clean, no warnings
- No individual position exceeds 20% NAV; largest is 15.01%
- Gross exposure at 29.14% NAV, far below 100% limit
- Leverage at 29.15% (0.2915x), well under 2x ceiling
- Drawdown at 7.01%, comfortably within 25% maximum
- Daily loss activity within 5% threshold
- 2 open positions out of max 6; 0 trades today out of max 20
- All order notionals under 20% NAV; largest is 16.39%
- No refused/rejected orders; no kill switch activation

**Compliance is CLEAR.**