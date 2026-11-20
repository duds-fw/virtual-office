# Standing Settlement Reconciliation — 2026-11-20

**Verdict: CLEAR.** Every settlement, identity, sizing and risk check passes against source; no discrepancy found.

Source: `/home/stocks/state/business-snapshot.json` (`generatedAt` 1795168030826, date 2026-11-20). All figures below are read from that file.

## 1. Order / fill settlement
- Orders: **26**, all `status: filled`, 26 unique IDs.
- Fills: **26**, 26 unique IDs, 26 distinct `orderId`s.
- **1:1** order↔fill match (each order has exactly one fill); **0 unsettled**, 0 open/unfilled orders.

## 2. Account identity checks (exact)
- cash + net = NAV: 792,789.663604439 + 138,959.1631907396 = **931,748.8267951786** = `account.nav` ✓
- gross = Σ position values: 138,959.1631907396 (AAPL) + 139,846.23175833176 (GLD) + 139,846.23175833176 (IWM) = **418,651.6267074031** = `account.gross` ✓
- net = long − short: (AAPL 138,959.1631907396 + IWM 139,846.23175833176) − GLD 139,846.23175833176 = **138,959.1631907396** = `account.net` ✓
- Unrealised P&L (`unrealisedPnlIdr`): AAPL −1,888.2163172140265; GLD 0; IWM 0.

## 3. One-order sizing
- There is no top-level `orderPctOfNav`. max(`order.notionalIdr`) = **152,374.02308076035** (`ord_mw0eheuq001`) / nav 931,748.8267951786 = **16.35%** (0.16354), under `maxOrderNotionalPct` 0.2.
- Worst per-order `riskApproval.measured.dailyChangePct` = **−0.04851372589834912 (−4.85%)**, `ord_mw4fm4yh011`, within `maxDailyLossPct` 0.05. There is no account-level `dailyChangePct` field; this is per-order only. (A nested `order.riskApproval.measured.orderPctOfNav` exists on some orders; not used for the top-level measure.)

## 4. Risk checks (all within limits)
- Leverage 0.4493 (44.93%) < 2.0; gross exposure 0.4493 < 1.0.
- Drawdown 6.83% < 25%.
- `tradesToday` 2 < 20.
- Open positions 3 ≤ 6; largest position 15.01% < 20%; min order notional 5,383.52 > 5,000.
- Kill switch: false (`risk.killSwitch`).
- riskApproval warnings: **0** — all 26 orders carry `warnings: []`.

## 5. Hard limits — UNCHANGED
`maxPositionPct` 0.2; `maxGrossExposurePct` 1; `maxLeverage` 2; `maxDrawdownPct` 0.25; `maxDailyLossPct` 0.05; `maxOpenPositions` 6; `maxDailyTrades` 20; `minNotionalIdr` 5000; `maxOrderNotionalPct` 0.2; `killSwitchFile` "risk-kill-switch". No limit was relaxed.

## 6. Market universe (standing baseline)
28 instruments / 26 tradable; gaps empty; CL and GC standing exclusions. These are read from `/home/stocks/state/business-market.json` (`generatedAt` 1795168030805, date 2026-11-20) — the market source — not from the account snapshot above, which carries no market/universe section. CL and GC are pre-existing data-integrity exclusions, not new failures.
