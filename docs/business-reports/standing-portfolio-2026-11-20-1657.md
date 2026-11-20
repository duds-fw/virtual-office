# Standing portfolio patrol — 2026-11-20 16:57

**Verdict: CLEAR** — no discrepancy; every identity check and risk limit passes.

Source: `/home/stocks/state/business-snapshot.json` alone (`date` 2026-11-20, `generatedAt` 1795165030887 ≈ 2026-11-20 08:57:10 UTC). All figures below trace to it.

## Account identity

| Check | Computation | Result |
|---|---|---|
| cash + net = NAV | 792,789.663604439 + 138,959.1631907396 | 931,748.8267951786 = `account.nav` ✓ |
| gross = Σ position values | 138,959.1631907396 + 139,846.23175833176 + 139,846.23175833176 (AAPL + GLD + IWM) | 418,651.6267074031 = `account.gross` ✓ |
| net = long − short | (AAPL 138,959.1631907396 + IWM 139,846.23175833176) − GLD 139,846.23175833176 | 138,959.1631907396 = `account.net` ✓ |

`account.openPositions` = 3.

## Positions as % of NAV

| Symbol | Side | Value (IDR) | % of NAV |
|---|---|---:|---:|
| AAPL | buy | 138,959.1631907396 | 14.91% |
| GLD | sell | 139,846.23175833176 | 15.01% |
| IWM | buy | 139,846.23175833176 | 15.01% |

Pct = `valueIdr` / `account.nav` (931,748.8267951786). **None reaches the 20% `maxPositionPct` cap.** GLD and IWM are **tied** at 15.01% (identical `valueIdr`); AAPL is lower at 14.91%. Unrealised P&L (`unrealisedPnlIdr`, British spelling): AAPL −1,888.2163172140265, GLD 0, IWM 0.

## Risk checks

- **Leverage:** `account.leverage` 0.4493181152128599 (44.93%) vs `maxLeverage` 2 (200%) — under; gross exposure 44.93% vs `maxGrossExposurePct` 1 (100%) — under.
- **Drawdown:** `account.drawdownPct` 0.06825117320482142 (6.83%) vs `maxDrawdownPct` 0.25 (25%) — under.
- **One-order sizing:** largest `order.notionalIdr` = 152,374.02308076035 (`ord_mw0eheuq001`); / `account.nav` 931,748.8267951786 = **16.35%** vs `maxOrderNotionalPct` 0.2 (20%) — under. No top-level `orderPctOfNav` on orders is used; the nested `riskApproval.measured.orderPctOfNav` reflects each order's historical NAV, so current sizing is recomputed here.
- **Daily change:** no account-level `dailyChangePct` field. Worst per-order `riskApproval.measured.dailyChangePct` = −0.04851372589834912 (−4.85%, `ord_mw4fm4yh011`) vs `maxDailyLossPct` 0.05 (5%) — within.
- **Orders/fills:** 26 orders, all `status: filled`; 26 fills matched by `orderId`; 0 unsettled or open orders.
- **Trades today:** `risk.tradesToday` 2 vs `maxDailyTrades` 20 — under.
- **Kill switch:** `risk.killSwitch` false (off).
- **Promoted strategies** (`status: promoted`, current `promotedAt`):
  - `XOM-trend-fast10-slow30` — 1795165030533
  - `GLD-momentum-lookback30-threshold0` — 1795154863611
  - `IWM-mean_reversion-entry1-5-period10` — 1795165030525
  - `AAPL-trend-fast10-slow20` — 1795165030519

## Hard limits — UNCHANGED

`maxPositionPct` 0.2 · `maxGrossExposurePct` 1 · `maxLeverage` 2 · `maxDrawdownPct` 0.25 · `maxDailyLossPct` 0.05 · `maxOpenPositions` 6 · `maxDailyTrades` 20 · `minNotionalIdr` 5000 · `maxOrderNotionalPct` 0.2 · `killSwitchFile` "risk-kill-switch". No limit loosened.
