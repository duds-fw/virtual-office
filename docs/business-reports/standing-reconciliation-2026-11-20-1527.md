# Standing reconciliation — 2026-11-20 15:27

**Verdict: CLEAR** — every identity, position and settlement check reconciles; no discrepancy.

Source: `state/business-snapshot.json` — `date` 2026-11-20, `generatedAt` 1795159630913 (2026-11-20T07:27:10.913Z / 15:27 local UTC+8). Every figure below is read from that file.

## 1. Identity checks
- **cash + net = NAV:** 792,789.663604439 + 138,959.1631907396 = **931,748.8267951786** = `account.nav`. Match.
- **gross = Σ position.valueIdr:** 138,959.1631907396 (AAPL) + 139,846.23175833176 (GLD) + 139,846.23175833176 (IWM) = **418,651.6267074031** = `account.gross`. Match.
- **net = long − short:** long (buy: AAPL + IWM) 278,805.39494907136 − short (sell: GLD) 139,846.23175833176 = **138,959.1631907396** = `account.net`. Match.
- Per-position P&L is `unrealisedPnlIdr` (British spelling): AAPL −1,888.2163172140265, GLD 0, IWM 0. There is no account-level daily-change field.

## 2. Order / fill reconciliation
- Counts: **26 orders** (`orders[]`), **26 fills** (`fills[]`).
- Uniqueness: 26 distinct order IDs and 26 distinct fill IDs; each fill `orderId` maps 1:1 to exactly one order — no duplicates, no orphans.
- All filled: every order `status` = `filled` (26/26).
- Unsettled: **0** — no open/unfilled orders, no fills without their order.
- Largest single order: `ord_mw0eheuq001` `notionalIdr` 152,374.02308076035 ÷ `account.nav` 931,748.8267951786 = **16.35%** (below the 20% `maxOrderNotionalPct`). No order carries an `orderPctOfNav` field; this is computed from `notionalIdr` and `account.nav`.

## 3. Hard limits — UNCHANGED
Restated from `risk.limits`; none widened:

| Field | Value |
|---|---|
| `maxPositionPct` | 0.2 (20%) |
| `maxGrossExposurePct` | 1 (100%) |
| `maxLeverage` | 2 |
| `maxDrawdownPct` | 0.25 (25%) |
| `maxDailyLossPct` | 0.05 (5%) |
| `maxOpenPositions` | 6 |
| `maxDailyTrades` | 20 |
| `minNotionalIdr` | 5000 |
| `maxOrderNotionalPct` | 0.2 (20%) |

`killSwitchFile` "risk-kill-switch"; `risk.killSwitch` false; `risk.tradesToday` 2. No limit was loosened in this settlement.
