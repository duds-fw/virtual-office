# Standing Portfolio Patrol — 2026-11-20 16:37

**Verdict: CLEAR** — every hard limit holds and the account identities reconcile.

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-11-20, `generatedAt` 1795163830894 = 2026-11-20 08:37:10 UTC / 16:37 UTC+8). Every figure below is read from, or computed directly from, that file.

## Account identity
- cash 792,789.66 + net 138,959.16 = NAV 931,748.83 IDR (matches `account.nav`) ✓
- gross 418,651.63 = sum of the 3 position values (AAPL 138,959.16 + GLD 139,846.23 + IWM 139,846.23) ✓
- net 138,959.16 = longs (AAPL + IWM = 278,805.39) − shorts (GLD 139,846.23) ✓

## Positions as % of NAV
| Symbol | Side | Value IDR | % NAV |
|---|---|---|---|
| GLD | sell | 139,846.23 | 15.01% |
| IWM | buy | 139,846.23 | 15.01% |
| AAPL | buy | 138,959.16 | 14.91% |

None is at the 20% `maxPositionPct` cap and they are not tied: the largest (GLD/IWM) is 15.01%, 4.99 points below the cap.

## Risk checks
- Leverage 0.4493 (44.93%) vs max leverage 2 — within.
- Drawdown 6.83% vs max 25% — within.
- One-order sizing: `max(order.notionalIdr) / account.nav` = 152,374.02 / 931,748.83 = **16.35%**, from order `ord_mw0eheuq001`, below the 20% `maxOrderNotionalPct` cap. (Computed from source; no `orderPctOfNav` field used.)
- Kill switch `false`; `killSwitchFile` `risk-kill-switch` not triggered.
- Orders/fills: 26 orders, all `filled`; 26 matching fills; 0 unsettled. `tradesToday` 2 vs max 20.

## Promoted strategies (status `promoted`; current `promotedAt` from source)
| Strategy | promotedAt (epoch ms) |
|---|---|
| XOM-trend-fast10-slow30 | 1795163830592 |
| GLD-momentum-lookback30-threshold0 | 1795154863611 |
| IWM-mean_reversion-entry1-5-period10 | 1795163830575 |
| AAPL-trend-fast10-slow20 | 1795163830555 |

Advancing `promotedAt` values are expected desk refreshes, not a limit change.

## Hard limits — UNCHANGED (`risk.limits` from source)
- `maxPositionPct` 0.2 (20%)
- `maxGrossExposurePct` 1 (100%)
- `maxLeverage` 2
- `maxDrawdownPct` 0.25 (25%)
- `maxDailyLossPct` 0.05 (5%)
- `maxOpenPositions` 6
- `maxDailyTrades` 20
- `minNotionalIdr` 5000
- `maxOrderNotionalPct` 0.2 (20%)
- `killSwitchFile` `risk-kill-switch`
