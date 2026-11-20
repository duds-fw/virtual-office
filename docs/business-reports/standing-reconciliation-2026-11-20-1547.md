# Standing Reconciliation — 2026-11-20 15:47

**Verdict: CLEAR.** Every identity reconciles to source; no discrepancy found.

Source: `/home/stocks/state/business-snapshot.json` — `generatedAt` **1795160830900** (2026-11-20T07:47:10.900Z UTC, derived from that epoch; `date` field = 2026-11-20). All figures below are read from that file.

## 1. Identity checks

| Check | Computation from source | Result |
|---|---|---|
| cash + net = NAV | 792789.663604439 + 138959.1631907396 | **931748.8267951786** = `account.nav` ✓ |
| gross = Σ position `valueIdr` | 138959.1631907396 (AAPL) + 139846.23175833176 (GLD) + 139846.23175833176 (IWM) | **418651.6267074031** = `account.gross` ✓ |
| net = long − short | long 278805.39494907136 (AAPL+IWM) − short 139846.23175833176 (GLD) | **138959.1631907396** = `account.net` ✓ |

`account.openPositions` = 3 = number of positions (AAPL buy, GLD sell, IWM buy). Unrealised P&L is held per position as `unrealisedPnlIdr` (AAPL −1888.2163172140265; GLD 0; IWM 0). No account-level `dailyChangePct` field exists and none is used here.

## 2. Order / fill reconciliation

- Orders: **26**; unique order IDs: **26**; status `filled`: **26**.
- Fills: **26**; unique fill IDs: **26**; each `fill.orderId` maps 1:1 to an order ID.
- Unsettled / open orders: **0**.
- Largest single order (computed as `max(order.notionalIdr) / account.nav`; this is not a stored field): `ord_mw0eheuq001`, notionalIdr 152374.02308076035 ÷ nav 931748.8267951786 = **16.35%**.

## 3. Hard limits — UNCHANGED

Restated from `risk.limits`, all **UNCHANGED** (`risk.killSwitch` = false):

- `maxPositionPct` 0.2 · `maxGrossExposurePct` 1 · `maxLeverage` 2
- `maxDrawdownPct` 0.25 · `maxDailyLossPct` 0.05
- `maxOpenPositions` 6 · `maxDailyTrades` 20
- `minNotionalIdr` 5000 · `maxOrderNotionalPct` 0.2 · `killSwitchFile` `risk-kill-switch`

Observed: `leverage` 0.4493181152128599, `drawdownPct` 0.06825117320482142, `tradesToday` 2. No limit was loosened.
