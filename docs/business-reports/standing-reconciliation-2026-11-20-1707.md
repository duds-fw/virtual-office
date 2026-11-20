# Standing Reconciliation — 2026-11-20 17:07

**Verdict: SETTLED — no discrepancy.** Every identity, settlement and risk check passes against source.

Sources: `business-snapshot.json` generatedAt `1795165630837` (date 2026-11-20); `business-market.json` generatedAt `1795165630814` (date 2026-11-20).

## 1. Account identity
- cash + net = NAV: 792,789.663604 + 138,959.163191 = 931,748.826795 = `account.nav` ✓
- gross = Σ position values: 138,959.163191 (AAPL) + 139,846.231758 (GLD) + 139,846.231758 (IWM) = 418,651.626707 = `account.gross` ✓
- net = long − short: (138,959.163191 AAPL + 139,846.231758 IWM) − 139,846.231758 GLD = 138,959.163191 = `account.net` ✓

Positions (`openPositions` 3): AAPL buy 138,959.163191 (`unrealisedPnlIdr` −1,888.216317); GLD sell 139,846.231758 (`unrealisedPnlIdr` 0); IWM buy 139,846.231758 (`unrealisedPnlIdr` 0).

## 2. Order / fill reconciliation
- Orders: 26, all `status: filled`; 26 unique order IDs.
- Fills: 26, 26 unique fill IDs.
- Unsettled: 0. One-to-one: each of the 26 orders has exactly one fill matching its `orderId` (26/26), no orphans, no duplicates.
- Largest single order: `ord_mw0eheuq001` notionalIdr 152,374.023081 / nav 931,748.826795 = **16.35%** (computed — no top-level `orderPctOfNav` field).
- Note: account has no `dailyChangePct` field; the most negative per-order `riskApproval.measured.dailyChangePct` is −4.85% (`ord_mw4fm4yh011`).

## 3. Risk state
- Leverage 0.449318 (44.93%); `drawdownPct` 0.068251 (6.83%); `tradesToday` 2 (`risk.tradesToday`); kill switch `false`.
- All within configured limits.

## 4. Hard limits — UNCHANGED
`maxPositionPct` 0.2; `maxGrossExposurePct` 1; `maxLeverage` 2; `maxDrawdownPct` 0.25; `maxDailyLossPct` 0.05; `maxOpenPositions` 6; `maxDailyTrades` 20; `minNotionalIdr` 5000; `maxOrderNotionalPct` 0.2; `killSwitchFile` `risk-kill-switch`. No limit relaxed.

All figures traced to the two source files; generatedAt values above.
