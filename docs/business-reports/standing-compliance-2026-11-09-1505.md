# Standing Compliance Report — 2026-11-09 15:05

**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-11-09; NAV 942,086.59 IDR, cash 803,751.66 IDR, 3 open positions, leverage 0.45, drawdown 5.8%).

## Risk limits (unchanged, all within office bounds)
- `maxPositionPct` 0.20 · `maxGrossExposurePct` 1.00 · `maxLeverage` 2.00 · `maxDrawdownPct` 0.25 · `maxOpenPositions` 6 · `maxDailyTrades` 20.
- Observed post-trade: gross 45.2% of NAV, leverage 0.45, 3 open positions, drawdown 5.8%. **No breach.** No kill switch event, no order-level risk warnings (`riskApproval.warnings` empty on all orders).

## Orders (recently observed: filled)
All 15 orders in snapshot status `filled` with standard notional ~150k IDR (~15% of NAV) and desk source.

## Skipped / refusals (stand-down decisions)
| Strategy | Symbol | Reason |
|---|---|---|
| XLE-trend-fast10-slow20 | XLE | below the notional floor (desk position too small to rebalance) |
| JPM-mean_reversion-entry1-period30 | JPM | below the notional floor (no JPM-held position) |
| IWM-mean_reversion-entry1-5-period10 | IWM | below the notional floor (IWM position liquidated 2026-09) |

"already at target": XOM-trend-fast10-slow30, GLD-momentum, NVDA-mean_reversion, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40.

Net effect: zero new fills; standing exposure unchanged (XOM, NVDA long; GLD short).

## Validated vs measured discrepancy (worth noting)
- `XLE-trend-fast10-slow20` (`status: promoted`) — validation notes claim out-of-sample Sharpe 2.26, but measured metrics show out-of-sample Sharpe −0.075 (`profitFactor` 0.93). Notes explicitly say "out-of-sample sharpe -0.08 is below 0.5". Handle with care — promoted record retains a `pass` validation tag despite a negative OOS result.
- Several promoted trend strategies likewise carry notes flagging OOS Sharpe below the 0.5 floor: XOM 10/30 (−0.11), XOM 15/20 (0.46), XOM 10/40 (0.07, only 23 trades).

## Promotions
- No new promotions recorded since last snapshot (`promotions`: []).

## Verdict
No risk-breach or order refusal escalated at this time; strategy exposure unchanged. Recommend QA re-review of the XLE 10/20 (and XOM trend family) promotion records showing negative/OOS-below-threshold metrics retained under a `pass` validation tag, before any further allocation.