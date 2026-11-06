# Standing Compliance Report — 2026-11-06 20:05

**Status:** Mostly clear. NAV 935,051 IDR (drawdown 6.49%, under 25% limit); leverage 0.75; 5 open positions; 2 trades today; kill switch off.

## Refusal / skip worth noting
- **JPM-mean_reversion-entry1-period30** — desk decision `skipped` (below the notional floor). No JPM exposure taken; lowest notional ($≈5.4k floor) not met. Strategy remains promoted but untradable at current size.

## Promotion-consistency flags
Several already-promoted strategies carry OOS Sharpe below the 0.5 reference floor while status=Promoted (XLE 10/20: −0.11; XOM 10/30: 0.18; XOM 15/20: 0.32; XOM 10/40: 0.34). Promotions were ratified by QA with explicit notes, so no action required, but worth re-checking on next refresh.

## Orders
All 12 recorded orders filled; no risk-warning flags in `riskApproval.warnings`. No further refusals to report.
