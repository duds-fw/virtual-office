# Standing execution-book patrol — 2026-12-14

Owner: Trader (patrol) · Evidence: `node portfolio.js account`, `node business-report.js digest`, snapshot decisions.

## Book
- 5 open positions / 6 max. All sized ~136k IDR (~15% NAV each), within 20% per-instrument limit.
- Sides: GLD short, IWM long, MXNUSD short, CAT short, EEM long. Net exposure mixed (not one-way).
- No orders placed today (0/20). 8 desk decisions, all `skipped` (already at target / no entry signal). No refusals.

## Execution quality
- No slippage/fee anomaly visible at patrol level: fees total 11,644 IDR cumulative (tracked). Today's day P&L -273 IDR.
- No orphan orders, no stuck fills reported. Reconciliation not re-run in this patrol (read-only evidence from account/digest).

## Flags
- Two promoted strategies backing/considered for book were flagged demoted on remeasurement (XMRUSD mean_reversion, GLD 30-day momentum +2%). XMRUSD has no open position; GLD has an open short backed by GLD 30-bar momentum (distinct strategy id) — confirm no position is held solely on a demoted strategy.
- Gross 75.3% of NAV — comfortable but leaves limited room for a 6th position at same sizing.

Verdict: Book clean. No execution action. Escalate demotion/position-backing confirmation to risk & data-integrity.
