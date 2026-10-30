# Standing Compliance Patrol — 2026-10-30 21:27

Source: `/home/stocks/state/business-snapshot.json` (read only).

## Summary
Clear. No refused/blocked orders in snapshot; all 23 orders show `status: filled`. Kill switch off. Gross exposure 74.2% of NAV, leverage 0.74 (limits 100% / 2.0). 5 open positions (limit 6), each ~15% of NAV (cap 20%). Drawdown 0.0014% (limit 25%). Realized PnL -36,762 IDR (~-2.3%).

## Items worth noting (warnings on filled orders)
- `ord_mvu0iw87003` (GLD sell): `near_max_gross` — gross would have been 80.7% of NAV, close to the 100% limit. Filled.
- `ord_mvsg6886001` (JPM sell): `near_max_position` — JPM would have been 20.0% of NAV, close to the 20% limit. Filled.

## Capacity
- `tradesToday = 20` equals `maxDailyTrades = 20`. Further desk orders today will be refused until the counter resets.

## Verdict
No refusal occurred; two near-limit warnings recorded and accepted. Standing patrol: OK, with capacity note.
