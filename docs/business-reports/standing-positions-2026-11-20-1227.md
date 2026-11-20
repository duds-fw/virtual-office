# Standing Positions — 2026-11-20 12:27

Patrol between scheduled intakes. Sole source: `state/business-snapshot.json` (date 2026-11-20, generatedAt 1795148830716). No order placed; nothing promoted.

## Account (source: `account`)
- NAV 933,543.73 IDR · gross 140,194.68 IDR · leverage 0.1502
- Drawdown 6.65% · open positions 1

## Open positions (source: `positions[]`)
| Symbol | Side | Units | Value IDR | % of NAV | Unrealised P&L IDR |
|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 140,194.68 | 15.02% | -652.70 |

% of NAV = valueIdr / account.nav = 140,194.67657608434 / 933,543.7251075566 = 0.15017.

## Call: no change
Keep AAPL. Desk decision for `AAPL-trend-fast10-slow20` is `skipped` — "already at target" (`decisions[1]`); no exit signal recorded. Position is 15.02% of NAV, under recorded `risk.limits.maxPositionPct` 0.20; drawdown 6.65% under `maxDrawdownPct` 0.25; `risk.killSwitch` false. Nothing has changed: no close, no order, no promotion (`promotions: []`, `demotions: []`). Limits quoted as recorded, not looser.
