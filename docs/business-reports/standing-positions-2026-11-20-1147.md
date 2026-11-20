# Standing positions — patrol 2026-11-20 11:47

Source: `/home/stocks/state/business-snapshot.json` (`date`: 2026-11-20). Patrol only; no order placed.

## Open positions (1)

| Symbol | Side | Units | Market value (IDR) | % of NAV | Unrealised P&L (IDR) |
|---|---|---:|---:|---:|---:|
| AAPL | buy | 0.02179093985297899 | 140,194.68 | 15.02% | -652.70 |

All figures from `positions[0]`; NAV IDR 933,543.73 from `account.nav`. 140,194.68 / 933,543.73 = 15.02%. `account.openPositions` = 1, matching the single `positions[]` entry.

## Close decision

No close warranted — nothing has changed. The AAPL long is 15.02% of NAV, within recorded `risk.limits.maxPositionPct` 0.2; gross exposure 0.1502 is under `maxGrossExposurePct` 1 and leverage 0.1502 under `maxLeverage` 2; drawdown 6.65% is under `maxDrawdownPct` 0.25. `risk.killSwitch` is false and `risk.tradesToday` is 0. `decisions[]` records `AAPL-trend-fast10-slow20` as `skipped` — "already at target" — i.e. no exit signal. The unrealised IDR 652.70 loss gives no recorded reason to exit. No order placed.
