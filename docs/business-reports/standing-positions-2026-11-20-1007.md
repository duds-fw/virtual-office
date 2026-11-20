# Standing Positions Patrol — 2026-11-20

Patrol between scheduled intakes. No order placed. Every figure traces to
`/home/stocks/state/business-snapshot.json` (`date` = 2026-11-20).

## Open positions (1)

`account.openPositions` = 1; `positions[]` holds exactly one entry.

| Symbol | Market | Direction | Units | Value (IDR) | Unrealised P&L (IDR) |
|---|---|---|---|---|---|
| AAPL | equities | buy (long) | 0.02179093985297899 | 140194.67657608434 | -652.7029318692911 |

`positions[0]`; mark price `priceIdr` = 6433622.3.

## Assessment: no close — nothing has changed

- AAPL stays backed by strategy `AAPL-trend-fast10-slow20` (`status`:
  "promoted"). Its latest signal is `skipped` / "already at target" —
  no exit signal since the last intake.
- Unrealised loss of -652.70 IDR is ~0.47% of position value: immaterial.
- Value is ~15.0% of NAV (140194.67657608434 / 933543.7251075566),
  within the recorded `maxPositionPct` 0.2. Recorded limits all respected:
  leverage 0.15017472969456472 < maxLeverage 2; gross 140194.67657608434
  < maxGrossExposurePct 1 of NAV; drawdownPct 0.06645627489244345
  < maxDrawdownPct 0.25; 1 open < maxOpenPositions 6.
- `risk.killSwitch` false; `risk.tradesToday` 0.

No limit is breached and none is assumed looser than recorded. Hold AAPL.
Patrol only — no order placed, no execution.
