# Standing Reconciliation — 2026-12-11 10:59 UTC

Scope: settlement/cash integrity patrol (task_1vtl2a, fin).

## Snapshot (from /home/stocks/state/business-snapshot.json)
- Open positions: 2 (GLD etfs short 0.021998207777561337 @ avg 6,468,857.44 IDR, mark 6,215,689.48, value 136,734.03 IDR, uPnL +5,569.24; IWM etfs long 0.028162170059836403 @ avg 4,855,237.66 IDR, mark 4,855,237.66, value 136,734.03 IDR, uPnL 0.00)
- Gross exposure (sum abs values): 273,468.06 IDR
- Risk: killSwitch=false, tradesToday=2/20, drawdown limit 25%, daily loss limit 5%, max open positions 6
- Recent orders (desk): ord_mxihy05x009 IWM buy filled 136,734.03 IDR (risk-approved, promoted strategy IWM-mean_reversion-entry1-5-period10); ord_mxihy04u007 GLD sell filled 6,280.70 IDR (risk-approved, promoted strategy GLD-momentum-lookback30-threshold0). Both filled, risk-checked, no warnings.

## Reconciliation
- Cash/NAV fields not explicit at top level of snapshot; order risk snapshots report NAV ~911,547.63 IDR and post-trade consistency (gross 30.0% of NAV, leverage ~0.306). Position values sum to 273,468.06 IDR, matching gross.
- No pending/failed orders observed in snapshot. No position-count mismatch (2 open <= 6).
- Cash/position mismatch: **none detected** (book internally consistent on available fields).

**Status: CLEAR (one-line).** No settlement/cash integrity exception detected.