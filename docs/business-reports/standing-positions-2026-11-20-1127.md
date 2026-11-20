# Standing positions patrol — 2026-11-20 11:27

Source: `state/business-snapshot.json` (date 2026-11-20). Figures below trace only to that file.

## Open positions (account.openPositions = 1)

| Symbol | Units | Value (IDR) | Unrealised P&L (IDR) |
|---|---|---|---|
| AAPL (buy, equities) | 0.02179093985297899 | 140,194.67657608434 | -652.7029318692911 |

## Proposed action

**AAPL — close nothing; hold.** No recorded basis to close:

- Decision record (line 2229-2233): `AAPL-trend-fast10-slow20` action `skipped`, reason **"already at target"** — the desk's last recorded intent is to hold at target.
- Strategy (line 1877-1960): `AAPL-trend-fast10-slow20` status `promoted`, validation `pass` (2026-11-19), no demotion. Position is with thesis, not against it.
- Limits (line 1007-1018) not breached: position is 15.02% of NAV vs `maxPositionPct` 0.20; account `drawdownPct` 0.0665 vs `maxDrawdownPct` 0.25. Gross/leverage 0.1502 vs limits 1 / 2.
- No data-quality flag on AAPL; P&L (-652.70, ~0.5% of notional) is not a stop or thesis-break signal in the data.

Unrealised P&L is a recorded figure, not a signal to act on. No order placed, nothing promoted, no limit treated as looser than recorded.

**Bottom line: nothing has changed since the last intake — no close recommended.**
