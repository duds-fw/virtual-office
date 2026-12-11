# Standing execution-book patrol

- Timestamp (UTC): 2026-12-11-1358
- Source: `/home/stocks/state/business-snapshot.json` (2026-12-11, generated 2026-12-11T13:48:41Z)

## Open positions (2 of 6 allowed)

| Symbol | Market | Side | Units | Avg (IDR) | Last (IDR) | Value (IDR) | Unrealised PnL (IDR) | % NAV |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell (short) | 0.02199821 | 6,468,857.44 | 6,215,689.48 | 136,734.03 | +5,569.24 | 15.0% |
| IWM | etfs | buy (long) | 0.02816217 | 4,855,237.66 | 4,855,237.66 | 136,734.03 | 0.00 | 15.0% |

- Gross exposure 273,468.06 IDR (30.0% of NAV 911,274.16 IDR); net exposure 0 IDR — the two legs offset in sign but not in asset.
- Fills today: 2 of the 20-per-day allowance (`tradesToday` = 2).

## Execution state
- GLD short: mark 6,215,689.48 IDR is below the 6,468,857.44 IDR average, so the short is in profit by 5,569.24 IDR. GLD is down 4.13% on the day and 7.40% over 20 sessions. The desk skipped the rule this cycle with reason "already at target" — the position is at its target weight, not being chased.
- IWM long: mark equals the average price, so the position is flat at +0.00 IDR. IWM is down 3.05% on the day and 6.70% over 20 sessions. The desk skipped with reason "already at target".
- No position was opened, resized, or closed in this cycle: 0 orders placed, 0 refusals.

## Assessment
- No concentration breach: each position is 15.0% of NAV against the 20% per-instrument limit.
- Both positions are backed by a promoted strategy (`GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`); both rules still satisfy the promotion criteria.
- Neither position is at a risk limit, neither is stale (both symbols are priced on current bars), and neither leg is a forced close.

## Action
No close required. Hold both: the GLD short while the momentum rule stays promoted and price stays below entry, the IWM long while the mean-reversion rule stays promoted. Re-open the file if a rule is demoted, if the mark moves to the other side of the average, or if a limit starts to bind.
