# Standing Portfolio Patrol — 2026-11-20 17:37

**Verdict: CLEAR** — all identity, exposure and risk checks pass; no limit changed.

Source: `/home/stocks/state/business-snapshot.json` (`date` 2026-11-20, `generatedAt` 1795167430868 = 2026-11-20T09:37:10.868Z).

## Identity checks

| Check | Source-valued computation | Result |
|---|---|---|
| cash + net = NAV | 792,789.66 + 138,959.16 | 931,748.83 = `account.nav` ✓ |
| gross = Σ position values | 138,959.16 + 139,846.23 + 139,846.23 | 418,651.63 = `account.gross` ✓ |
| net = long − short | (AAPL + IWM) 278,805.39 − GLD 139,846.23 | 138,959.16 = `account.net` ✓ |

`openPositions` 3 = 3 position rows. `unrealisedPnlIdr`: AAPL −1,888.22, GLD 0, IWM 0. `realizedPnl` −59,725.28; `feesPaid` 6,637.67.

## Positions as % of NAV (NAV 931,748.83)

| Symbol | Side | Value IDR | % NAV |
|---|---|---:|---:|
| AAPL | buy | 138,959.16 | 14.91% |
| GLD | sell | 139,846.23 | 15.01% |
| IWM | buy | 139,846.23 | 15.01% |

None at the 20% `maxPositionPct` cap. GLD and IWM are tied with each other at 15.01% (both `valueIdr` 139,846.23175833176); no tie at the cap.

## Risk checks

- Leverage `account.leverage` 0.4493 (44.93%) < `maxLeverage` 2.
- Drawdown `account.drawdownPct` 0.0683 (6.83%) < `maxDrawdownPct` 0.25.
- One order: no top-level `orderPctOfNav` field. Computed `max(order.notionalIdr)/account.nav` = 152,374.02 / 931,748.83 = **16.35%** (`ord_mw0eheuq001`), < `maxOrderNotionalPct` 0.2. Nested `order.riskApproval.measured.orderPctOfNav` exists on some orders (max 0.150135, `ord_mvy7m2pa007`) — a per-order field only.
- Daily change: no account-level `dailyChangePct`; per-order `riskApproval.measured.dailyChangePct` worst −0.0485 (−4.85%, `ord_mw4fm4yh011`), within `maxDailyLossPct` 0.05.
- Orders/fills: 26 orders, all `status: filled`; 26 matching fills; 0 open or unsettled.
- `risk.tradesToday` 2 < `maxDailyTrades` 20.
- `risk.killSwitch` false (`killSwitchFile` `risk-kill-switch`): inactive.
- Promoted strategies (current `promotedAt`, no later demotion): `XOM-trend-fast10-slow30` 1795167430525; `GLD-momentum-lookback30-threshold0` 1795154863611; `IWM-mean_reversion-entry1-5-period10` 1795167430518; `AAPL-trend-fast10-slow20` 1795167430513 — all 2026-11-20 (first two were demoted before promotion; last two `demotedAt` null).

## Hard limits — UNCHANGED

`risk.limits`: `maxPositionPct` 0.2 (20%), `maxGrossExposurePct` 1 (100%), `maxLeverage` 2, `maxDrawdownPct` 0.25 (25%), `maxDailyLossPct` 0.05 (5%), `maxOpenPositions` 6, `maxDailyTrades` 20, `minNotionalIdr` 5,000, `maxOrderNotionalPct` 0.2 (20%), `killSwitchFile` `risk-kill-switch`. No limit loosened.
