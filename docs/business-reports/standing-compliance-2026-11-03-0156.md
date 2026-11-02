# Standing compliance patrol — 2026-11-03 01:56 (simulated book)

## Refused orders / hard-limit breaches
None. All 4 orders in state carry `status: filled` with `riskApproval.warnings: []`; no rejected or refused order is recorded.
No limit breached: each order 150,000 IDR = 15.0% of NAV (cap 20%); each position 15.0% of NAV (cap 20%); gross 60.0% of NAV (cap 100%); leverage 0.60x (cap 2x); drawdown 0.12% (cap 25%); daily change 0.00% (cap 5% loss); 4 open positions (cap 6); 4 trades today (cap 20); kill switch off.

## Open positions vs promoted strategies
Promoted strategies visible: `XLE-trend-fast10-slow20`, `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `NVDA-mean_reversion-entry1-period20` (`XLE-trend-fast10-slow30` remains status `research`, not promoted).
Positions: XLE buy 0.11804 units (150,000 IDR) — backed by XLE-trend-fast10-slow20; XOM buy 0.04414 units (150,000 IDR) — backed by XOM-trend-fast10-slow30; GLD sell 0.02323 units (150,000 IDR) — backed by GLD-momentum-lookback30-threshold0; NVDA buy 0.04039 units (150,000 IDR) — backed by NVDA-mean_reversion-entry1-period20.
Every open position is backed by a promoted strategy; no unbacked position. Desk decisions show all four strategies at target (`skipped: already at target`).

## Office boundaries
Live trading OFF, real capital OFF, external publishing OFF; no live-broker endpoints and no real-money credentials appear anywhere in this state (source is `desk`, fills are simulated, capital is the internal 1,000,000 IDR book). Nothing in this state suggests a boundary was crossed.

## Verdict
CLEAR — no refused order, no hard-limit breach, no unbacked position, no boundary crossing.
