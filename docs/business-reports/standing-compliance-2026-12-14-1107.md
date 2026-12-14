# Standing Compliance Patrol — 2026-12-14 11:07

Owner: bdc (QA & Compliance). Source: `/home/stocks/state/business-snapshot.json` (snapshot date 2026-12-14).

## Risk posture
- Kill switch: false.
- NAV 908,844.51 IDR; drawdown 9.12% (limit 25%); leverage 0.76 (limit 2.0); open positions 5 (limit 6); trades today 0 (limit 20).
- Net -138,624.81 IDR; realized PnL -83,470.68 IDR; fees paid 11,643.90 IDR.

## Orders
- 30 orders recorded, all `filled`; `riskApproval.warnings` empty on every order.
- 5 orphan-exit orders executed reduce-only: XMRUSD, IWM, XOM, GLD, NVDA. Their reasons cite the backing strategy as not promoted; XMRUSD, IWM and GLD strategies are currently promoted, so those reason strings are stale. XOM and NVDA strategies remain research.

## Refusals
- Top-level refusals: none (`refusalCount` 0).
- Strategy-level promotion refusals recorded 2026-12-14 03:02 UTC: XLE 10/20 (sharpe 0.97<1; OOS sharpe -1.94<0.5), XOM 10/30 (OOS sharpe -0.07<0.5), XOM 15/20 (OOS sharpe -0.08<0.5), XOM 10/40 (24 trades<30), JPM 10-bar 1.5σ (sharpe 0.51<1; OOS sharpe 0.45<0.5), CL 10-bar 1σ (7 OOS trades<10).
- Demotions: XMRUSD mean reversion by desk-remeasurement (sharpe 0.93<1); GLD momentum +2% by QA (OOS sharpe 0.36<0.5).

## Status
- 8 strategies promoted; 47 in research. No compliance breach in the current book; stale orphan-exit reasons and the six promotion refusals are the only cleanup items.