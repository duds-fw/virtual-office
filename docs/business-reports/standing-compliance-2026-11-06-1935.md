# Standing Compliance Report — 2026-11-06 19:35

Date 2026-11-06; snapshot generated 2026-11-06.

## Summary
No kill switch; all risk limits within bounds (drawdown 6.49% of 25%, leverage 0.75 of 2.0, 5 of 6 open positions, 2 of 20 daily trades). NAV 935,051 IDR vs 1,000,000 capital; realised PnL -6,731.66 IDR.

## Notable orders / refusals
- **Order refusal:** `JPM-mean_reversion-entry1-period30` skipped entry on JPM reason "below the notional floor" (minNotionalIdr 5,000).
- All filled orders carry `riskApproval` with no warnings; post-trade gross exposure <= 0.75 of NAV.

## Compliance flags on promoted strategies
Validation `pass` recorded, but four promoted strategies have out-of-sample Sharpe below the 0.5 floor (flagged in promotion notes):
- `XLE-trend-fast10-slow20` OOS Sharpe -0.108
- `XOM-trend-fast10-slow30` OOS Sharpe 0.183
- `XOM-trend-fast15-slow20` OOS Sharpe 0.318
- `XOM-trend-fast10-slow40` OOS Sharpe 0.341
`XLE-trend-fast10-slow30` remains in `research` (OOS Sharpe -1.507); not promoted. Promotions list empty this run.

## Recommendation
No action required on position limits; revisit the four promoted strategies whose OOS Sharpe is below floor before next promotion cycle.
