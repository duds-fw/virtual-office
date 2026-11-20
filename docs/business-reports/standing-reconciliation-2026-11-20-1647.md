# Standing Reconciliation — 2026-11-20 16:47

**Verdict: CLEAR.** All identity checks hold; 26/26 orders filled with 26 matching fills and 0 unsettled; hard limits UNCHANGED.

Source (sole authority): `/home/stocks/state/business-snapshot.json` — `date` `2026-11-20`, `generatedAt` `1795164430969` (2026-11-20T08:47:10.969Z / 16:47 local UTC+8). All figures below are read directly from this snapshot.

## 1. Identity checks

| Check | Computation (source figures) | Result |
|---|---|---|
| cash + net = NAV | cash `792,789.663604439` + net `138,959.1631907396` = `931,748.8267951786` | = `account.nav` `931,748.8267951786` ✓ (Δ 0) |
| gross = Σ position values | AAPL `138,959.1631907396` + GLD `139,846.23175833176` + IWM `139,846.23175833176` = `418,651.6267074031` | = `account.gross` `418,651.6267074031` ✓ |
| net = long − short | long (buy) AAPL `138,959.1631907396` + IWM `139,846.23175833176` = `278,805.39494907136`; short (sell) GLD `139,846.23175833176`; difference `138,959.1631907396` | = `account.net` `138,959.1631907396` ✓ |

Positions: 3 (`account.openPositions` = 3) — AAPL buy, GLD sell, IWM buy. Unrealised P&L (`unrealisedPnlIdr`): AAPL `-1,888.2163172140265`, GLD `0`, IWM `0`.

## 2. Order / fill reconciliation

- Orders: **26**, all `status: filled`. Unique order IDs: **26** (no duplicates).
- Fills: **26**. Unique fill IDs: **26** (no duplicates).
- Every `fill.orderId` maps 1:1 to an order ID: **26/26 matched**; 0 orphan fills, 0 unfilled orders, **0 unsettled orders**.
- Largest single order (computed `notionalIdr ÷ account.nav`, not read from any order field): `ord_mw0eheuq001` — `152,374.02308076035 / 931,748.8267951786 = 16.35%`.

## 3. Hard limits — UNCHANGED

Restated from `risk.limits` (no limit relaxed):

- `maxPositionPct` **0.2** (20%)
- `maxGrossExposurePct` **1** (100%)
- `maxLeverage` **2**
- `maxDrawdownPct` **0.25** (25%)
- `maxDailyLossPct` **0.05** (5%)
- `maxOpenPositions` **6**
- `maxDailyTrades` **20**
- `minNotionalIdr` **5000**
- `maxOrderNotionalPct` **0.2** (20%)
- `killSwitchFile` `risk-kill-switch`; `risk.killSwitch` `false`

Current `account.drawdownPct` `0.06825117320482142` (6.83%) is within the 25% ceiling; `risk.tradesToday` `2` is within the 20-trade cap. No change to the tick interval or daily step cap.
