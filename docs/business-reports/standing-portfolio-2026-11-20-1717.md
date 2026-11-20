# Standing Portfolio Patrol — 2026-11-20 17:17

**Verdict: CLEAR.** All account identities reconcile and every risk check is within its hard limit. No limit was relaxed.

Source: `state/business-snapshot.json` — `date` **2026-11-20**, `generatedAt` **1795166230881** (2026-11-20T09:17:10Z; 17:17 UTC+8).

## Account identity checks

| Check | Computation | Result |
|---|---|---|
| cash + net = NAV | 792,789.66 + 138,959.16 | **931,748.83** = `account.nav` 931,748.83 ✓ |
| gross = Σ position values | 138,959.16 + 139,846.23 + 139,846.23 | **418,651.63** = `account.gross` 418,651.63 ✓ |
| net = long − short | (138,959.16 AAPL + 139,846.23 IWM) − 139,846.23 GLD | **138,959.16** = `account.net` 138,959.16 ✓ |

## Positions as % of NAV

| Symbol | Side | Value (IDR) | % of NAV |
|---|---|---|---|
| AAPL | buy | 138,959.16 | 14.91% |
| GLD | sell | 139,846.23 | 15.01% |
| IWM | buy | 139,846.23 | 15.01% |

None is at the 20% `maxPositionPct` cap. GLD and IWM are tied with each other at 15.01% (identical `valueIdr`), but neither is at or near the cap. All three use the British-spelled field `unrealisedPnlIdr` (AAPL −1,888.22; GLD 0; IWM 0).

## Risk checks

- **Leverage:** `account.leverage` 0.4493 (44.93%) vs `maxLeverage` 2 (200%) — under. Gross exposure 44.93% also under `maxGrossExposurePct` 100%.
- **Drawdown:** `account.drawdownPct` 0.0683 (6.83%) vs `maxDrawdownPct` 25% — under.
- **One-order sizing:** no account-level `orderPctOfNav` field exists. Largest single order = max(`order.notionalIdr`) 152,374.02 (**ord_mw0eheuq001**) / `account.nav` 931,748.83 = **16.35%**, under `maxOrderNotionalPct` 20%. (Nested `order.riskApproval.measured.orderPctOfNav` values where present peak near 15.01%.)
- **Daily change:** no account-level `dailyChangePct` field. Worst per-order `riskApproval.measured.dailyChangePct` = −0.04851 (**−4.85%**, ord_mw4fm4yh011), within `maxDailyLossPct` 5%.
- **Orders/fills:** 26 orders, all `status: filled`; 26 matching fills; **0 unsettled/open** orders.
- **Trades today:** `risk.tradesToday` 2 vs `maxDailyTrades` 20 — under. Open positions 3 vs `maxOpenPositions` 6 — under.
- **Kill switch:** `risk.killSwitch` **false** (off); `killSwitchFile` `risk-kill-switch`.
- **Promoted strategies** (status `promoted`, current `promotedAt`):
  - `XOM-trend-fast10-slow30` — promotedAt **1795166230529**
  - `GLD-momentum-lookback30-threshold0` — promotedAt **1795154863611**
  - `IWM-mean_reversion-entry1-5-period10` — promotedAt **1795166230521**
  - `AAPL-trend-fast10-slow20` — promotedAt **1795166230516**

## Hard limits — UNCHANGED

`maxPositionPct` 20% · `maxGrossExposurePct` 100% · `maxLeverage` 2x · `maxDrawdownPct` 25% · `maxDailyLossPct` 5% · `maxOpenPositions` 6 · `maxDailyTrades` 20 · `minNotionalIdr` 5,000 · `maxOrderNotionalPct` 20% · `killSwitchFile` `risk-kill-switch`.

All figures above trace to `state/business-snapshot.json` (`generatedAt` 1795166230881). No limit is stated looser than its source value.
