# Standing reconciliation — 2026-11-20 16:07

**Verdict: CLEAR — no discrepancy.** Source: `/home/stocks/state/business-snapshot.json`, `date` 2026-11-20, `generatedAt` **1795162030858** (derived UTC 2026-11-20T08:07:10Z). Every figure below is read from that file.

## 1. Identity checks
| Check | Operands (source values) | Result | Fields |
|---|---|---|---|
| cash + net = NAV | 792789.663604439 + 138959.1631907396 = 931748.8267951786 | OK | `account.cash`, `account.net`, `account.nav` |
| gross = Σ position values | 138959.1631907396 + 139846.23175833176 + 139846.23175833176 = 418651.6267074031 | OK | `account.gross`, `positions[].valueIdr` |
| net = long − short | (AAPL 138959.1631907396 + IWM 139846.23175833176) − GLD 139846.23175833176 = 138959.1631907396 | OK | `account.net`, `positions[].side` / `valueIdr` |

Positions: 3 (AAPL buy, GLD sell, IWM buy) = `account.openPositions` 3. `unrealisedPnlIdr`: AAPL −1888.2163172140265, GLD 0, IWM 0. `account.leverage` 0.4493181152128599.

## 2. Order / fill reconciliation
- `orders`: **26**; `fills`: **26**. All 26 order IDs unique; all 26 fill IDs unique.
- All 26 orders have `status: filled`. Each fill's `orderId` maps 1:1 to a distinct order (26/26 matched). **Unsettled / open orders: 0.**
- Largest single order by `notionalIdr`: `ord_mw0eheuq001` at 152374.02308076035 ÷ `account.nav` 931748.8267951786 = **16.35%** (computed from order + account fields; there is no order-level `orderPctOfNav`). Below the 20% order cap.

## 3. Hard limits — UNCHANGED
Restated from `risk.limits`; `risk.killSwitch` false, `risk.tradesToday` 2:
`maxPositionPct` 0.2 · `maxGrossExposurePct` 1 · `maxLeverage` 2 · `maxDrawdownPct` 0.25 · `maxDailyLossPct` 0.05 · `maxOpenPositions` 6 · `maxDailyTrades` 20 · `minNotionalIdr` 5000 · `maxOrderNotionalPct` 0.2 · `killSwitchFile` `risk-kill-switch`. No limit loosened.
