# Standing Positions Patrol — 2026-11-20 12:07

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-20). No order placed; nothing promoted.

## Open positions (account.openPositions = 1)

| Symbol | Side | Units | Value (IDR) | % of NAV | Unrealised P&L (IDR) |
|---|---|---|---|---|---|
| AAPL | buy | 0.02179093985297899 | 140,194.68 | 15.02% | -652.70 |

- All AAPL figures from `positions[0]`: value 140194.67657608434, priceIdr 6433622.3, unrealisedPnlIdr -652.7029318692911.
- % of NAV = value 140194.67657608434 / nav 933543.7251075566 = 0.1501747 (15.02%); corroborated by account.leverage 0.15017472969456472.
- `positions[]` contains no other entry.

## Call: no change

Nothing to close. The sole open position (AAPL) is backed by strategy `AAPL-trend-fast10-slow20`, recorded `status: promoted` (thesis thesis-2026-11-20.md), and the desk decision for AAPL is `skipped / "already at target"` — no orphan/stale position. Limits are unchanged, not looser than recorded: maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxDailyLossPct 0.05, maxOpenPositions 6, maxDailyTrades 20, maxOrderNotionalPct 0.2. Current gross 0.15 / leverage 0.1502 sit within them. Kill switch false; tradesToday 0.

Net: hold AAPL — no close, no order, no promotion.
