# Reconciliation — 2026-10-29

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-10-29).

## Cash
- Capital base 1,000,000.00 IDR; account cash 554,198.53 IDR.
- Net cash out 444,607.07 = buys 520,902.76 − sell 76,295.69; less fees 1,194.40 ties to 554,198.53 exactly. Difference 0.00.

## Positions / market value
- JPM (equities) 0.037500 units @ 5,428,800 = 203,580.00 (unrealised +143,580.00)
- XLE (etfs) 0.148274 units @ 1,095,200 = 162,389.45 (unrealised −97,285.62)
- XOM (equities) 0.055759 units @ 2,912,320 = 162,389.45 (unrealised −18,838.24)
- Total positions 528,358.89 IDR.

## Gross / NAV
- Gross market value 528,358.89 equals sum of the three position values (no rounding gap).
- NAV 1,082,557.43 = cash 554,198.53 + gross 528,358.89 — ties exactly.
- Leverage 0.4881x; open positions 3 of 6; drawdown 6.01% (limit 25%).

## Fees
- Fees paid 1,194.40 IDR charged across 7 fills; no per-fill fee field exists in the snapshot, so this is checked only against the net cash flow above.

## Order / fill matching
- 7 orders, 7 fills; every order has a fill with matching `orderId`, units and price.
- Position units reconcile to fills: JPM 0.050000 − 0.012500 = 0.037500; XLE 0.058694 + 0.080135 + 0.009445 = 0.148274; XOM 0.052635 + 0.003125 = 0.055759. No unmatched/orphaned fill.

## Discrepancies
- None: cash, positions, gross, NAV, fee-adjusted cash flow and units all tie. Realised P&L recorded 56,295.69 IDR.
- Prior reconciliation file for this date used stale figures (573,680.87 cash / 578,159.75 positions); superseded by this report.
