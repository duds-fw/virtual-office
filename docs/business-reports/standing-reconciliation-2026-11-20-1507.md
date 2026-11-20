# Standing Settlement Patrol — 2026-11-20 15:07

**Verdict: CLEAR — no discrepancy.**

Source: `/home/stocks/state/business-snapshot.json` — `date` 2026-11-20, `generatedAt` 1795158430918 (2026-11-20T07:07:10.918Z).

## 1. Identity checks
- **cash + net = NAV:** 792789.663604439 (`account.cash`) + 138959.1631907396 (`account.net`) = 931748.8267951786 = `account.nav`. MATCH.
- **gross = Σ position values:** 138959.1631907396 (AAPL) + 139846.23175833176 (GLD) + 139846.23175833176 (IWM) = 418651.6267074031 = `account.gross`. MATCH.
- **net = long − short:** (138959.1631907396 AAPL + 139846.23175833176 IWM) − 139846.23175833176 GLD = 138959.1631907396 = `account.net`. MATCH.
- `account.openPositions` = 3 = 3 entries in `positions[]`. MATCH.

## 2. Order / fill reconciliation
- `orders[]` = 26; `fills[]` = 26. Every order has exactly one fill (26 distinct `fills[].orderId`); 26 unique order IDs and 26 unique fill IDs — no duplicates.
- All 26 orders carry `status: "filled"`.
- **Unsettled = 0** (every filled order has a matching fill).
- One-order size (computed — no `orderPctOfNav` field on an order): max `order.notionalIdr` = 152374.02308076035 on order `ord_mw0eheuq001` (GLD buy, source verified); ÷ `account.nav` 931748.8267951786 = 0.1635 (16.35%).

## 3. Hard limits — UNCHANGED
Restated from `risk.limits` (none loosened): `maxPositionPct` 0.2; `maxGrossExposurePct` 1; `maxLeverage` 2; `maxDrawdownPct` 0.25; `maxDailyLossPct` 0.05; `maxOpenPositions` 6; `maxDailyTrades` 20; `minNotionalIdr` 5000; `maxOrderNotionalPct` 0.2; `killSwitchFile` "risk-kill-switch". `risk.killSwitch` false; `risk.tradesToday` 2.
