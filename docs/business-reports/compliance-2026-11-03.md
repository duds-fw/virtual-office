# Compliance and policy check — 2026-11-03

## Orders and risk approval
Four orders executed and all are filled, each with a clean riskApproval (warnings: none), order notional 150,000 IDR, ~15.0% of NAV order share, post position ~15.0%, post gross up to 60.1%, post leverage <=0.601, post 4 open positions, tradesToday 0-3 before each execution:
- XLE buy: post gross ~15.0%, post leverage 0.150, post open positions 1, tradesToday 0.
- XOM buy: post gross ~30.0%, post leverage 0.300, post open positions 2, tradesToday 1.
- GLD sell: post gross ~45.0%, post leverage 0.450, post open positions 3, tradesToday 2.
- NVDA buy: post gross ~60.1%, post leverage 0.601, post open positions 4, tradesToday 3.

## Order lifecycle
No order is refused: the snapshot orders list contains none in a refused state; all four show status filled. No order opened risk without a promoted strategy: the decisions log records all four strategies as skipped because already at target, and the four active positions came from filled orders for promoted target weights.

## Promoted strategies
XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20 — all promoted.

## Gaps found
This document is an internal policy review, not a regulated broker assurance. The business-market has 2 untradable instruments (CL, GC) but no current positions. Only 4 of 6 allowed positions are used. No gate blockers are shown. Pending stale data and owner decisions are reporting exceptions, not compliance breaches.

No policy breach in snapshot.

Source: business-snapshot.json and docs/agency-decisions.md only.