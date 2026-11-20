# Standing Positions Patrol — 2026-11-20 12:47

Evidence: `state/business-snapshot.json` (date 2026-11-20, generatedAt 1795150030708). Patrol between scheduled intakes; no order placed, nothing promoted.

## Open positions (1 of 1; account `openPositions` = 1)

| Symbol | Side | Units | Value (IDR) | Unrealised PnL (IDR) | % of NAV |
|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 140,194.68 | -652.70 | 15.02% |

- AAPL (equities): valueIdr 140,194.67657608434, unrealisedPnlIdr -652.7029318692911. % of NAV = 140,194.68 / nav 933,543.73 = 0.15017 (15.02%).

## Decision: close nothing

Nothing has changed since the last intake; no close is warranted.

- Recorded decision for AAPL is `skipped — already at target`: this is the intended holding, not an orphan.
- Loss is small (-652.70 IDR). Position 15.02% of NAV is under recorded `maxPositionPct` 0.20; gross/leverage 0.1502 under `maxGrossExposurePct` 1 and `maxLeverage` 2; drawdown 6.65% under `maxDrawdownPct` 25%; `killSwitch` false.
- No limit is claimed looser than recorded. A risk-reducing close is never blocked, but none is needed; I place no order.

`promotions` and `demotions` are empty — I promote nothing.
