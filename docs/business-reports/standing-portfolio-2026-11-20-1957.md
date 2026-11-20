# Standing Portfolio Patrol — 2026-11-20 19:57

**Verdict: CLEAR.** All account identities reconcile and every risk check is inside its limit.

Source: `/home/stocks/state/business-snapshot.json` — `generatedAt` 1795175830985 (2026-11-20 11:57:10 UTC), `date` 2026-11-20. All figures below are taken from that snapshot. Currency IDR.

## Account identity checks

| Check | Computation | Result |
|---|---|---|
| Cash + net = NAV | 792,789.66 + 138,959.16 | 931,748.83 = `account.nav` ✅ |
| Gross = Σ position values | 138,959.16 + 139,846.23 + 139,846.23 | 418,651.63 = `account.gross` ✅ |
| Net = long − short | (138,959.16 AAPL + 139,846.23 IWM) − 139,846.23 GLD | 138,959.16 = `account.net` ✅ |

`account.openPositions` = 3 matches the three positions below. `account.realizedPnl` = −59,725.28 and `account.feesPaid` = 6,637.67 are reported as recorded.

## Positions as % of NAV

NAV = 931,748.83 (`account.nav`).

| Symbol | Side | Value (IDR) | % of NAV |
|---|---|---|---:|
| AAPL | buy | 138,959.16 | 14.91% |
| GLD | sell | 139,846.23 | 15.01% |
| IWM | buy | 139,846.23 | 15.01% |

Largest position is 15.01% of NAV. **None is at the 20% cap** (`maxPositionPct` 0.2). GLD and IWM are tied with each other at 15.01% (identical value 139,846.23), but neither is near the cap. Unrealised P&L (`unrealisedPnlIdr`): AAPL −1,888.22; GLD 0; IWM 0.

## Risk checks

- **Leverage:** 0.4493 (44.93%) vs 2x limit (`maxLeverage` 2) — within. Gross exposure 44.93% vs 100% cap (`maxGrossExposurePct` 1) — within.
- **Drawdown:** 6.83% (`account.drawdownPct` 0.06825) vs 25% limit — within.
- **One-order sizing:** largest single order is `ord_mw0eheuq001`, notional 152,374.02; 152,374.02 / 931,748.83 = **16.3536%** vs 20% cap (`maxOrderNotionalPct` 0.2) — within. Smallest is `ord_mw1i3kdg001` at 5,383.52, above the 5,000 floor (`minNotionalIdr` 5000). (Computed from `order.notionalIdr` / `account.nav`; no top-level order-percentage field exists. A nested `order.riskApproval.measured.orderPctOfNav` is present on other orders.)
- **Daily loss:** worst per-order `riskApproval.measured.dailyChangePct` is −4.85% (`ord_mw4fm4yh011`) vs 5% limit (`maxDailyLossPct` 0.05) — within. No account-level daily-change field exists.
- **Orders / fills:** 26 orders, all `status: filled`; 26 matching fills; 0 open or unsettled orders; 0 `riskApproval.warnings`.
- **Open positions:** 3 vs 6 cap (`maxOpenPositions` 6) — within.
- **Trades today:** 2 (`risk.tradesToday`) vs 20 limit (`maxDailyTrades`) — within.
- **Kill switch:** `risk.killSwitch` = false — off.
- **Promoted strategies** (`status: promoted`, current `promotedAt`):
  - `XOM-trend-fast10-slow30` — promotedAt 1795175830554
  - `GLD-momentum-lookback30-threshold0` — promotedAt 1795154863611 (older, retained)
  - `IWM-mean_reversion-entry1-5-period10` — promotedAt 1795175830543
  - `AAPL-trend-fast10-slow20` — promotedAt 1795175830534

## Hard limits — UNCHANGED

Restated from `risk.limits`, with no loosening: `maxPositionPct` 0.2; `maxGrossExposurePct` 1; `maxLeverage` 2; `maxDrawdownPct` 0.25; `maxDailyLossPct` 0.05; `maxOpenPositions` 6; `maxDailyTrades` 20; `minNotionalIdr` 5000; `maxOrderNotionalPct` 0.2; `killSwitchFile` "risk-kill-switch".
