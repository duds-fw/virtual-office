# Standing settlement reconciliation — 2026-11-20 18:07

**Verdict: CLEAR** — no discrepancy. Orders, fills, account identities, sizing and risk all reconcile to source; nothing loosened.

**Sources / timestamps.** `/home/stocks/state/business-snapshot.json`: `date` 2026-11-20, `generatedAt` 1795169231039 (all figures below except §6). `/home/stocks/state/business-market.json`: `generatedAt` 1795169231010 (§6 figures only).

## 2. Order / fill reconciliation
- `orders` (snapshot:48–816): 26 entries, 26 distinct ids, every one `status: filled` — **0 open or unsettled orders**.
- `fills` (snapshot:817–1104): 26 entries, 26 distinct fill ids and 26 distinct `orderId`s. Exact **1:1 match**: each `fill.orderId` maps to one `order.id` and vice versa; no orphan fill, no unfilled order.
- `account.openPositions` 3: AAPL buy, GLD sell, IWM buy (snapshot:19–47).

## 3. Account identities
- NAV 931,748.8267951786 = cash 792,789.663604439 + net 138,959.1631907396 (snapshot:9–12) — exact.
- Gross 418,651.6267074031 = sum of the 3 `positions[].valueIdr` (snapshot:19–46): AAPL 138,959.1631907396 + GLD 139,846.23175833176 + IWM 139,846.23175833176 — exact.
- Net 138,959.1631907396 = longs (AAPL + IWM = 278,805.39494907136) − short (GLD 139,846.23175833176) — exact.
- `unrealisedPnlIdr` (British spelling): AAPL −1,888.2163172140265; GLD 0; IWM 0. `leverage` 0.4493181152128599 = gross/NAV; `drawdownPct` 0.06825117320482142 (6.83%).

## 4. One-order sizing and daily change
- Largest single order: **`ord_mw0eheuq001`** (GLD buy), `notionalIdr` 152,374.02308076035 (snapshot:669–679). There is **no top-level `orderPctOfNav`**; computed 152,374.02308076035 / NAV 931,748.8267951786 = **16.35%**, inside `maxOrderNotionalPct` 0.2. A nested `riskApproval.measured.orderPctOfNav` exists on some orders only and is not used as the account figure.
- Worst per-order daily change: **`ord_mw4fm4yh011`** (IWM buy), `riskApproval.measured.dailyChangePct` −0.04851372589834912 = **−4.85%** (snapshot:461–488). There is **no account-level `dailyChangePct`** field; this value is per-order only.
- Largest position 139,846.23175833176 / NAV = 15.01% of the 20% position cap.

## 5. Risk controls
- `riskApproval.warnings` is `[]` on all 26 orders → **0 warnings**.
- `risk.killSwitch` false; `killSwitchFile` "risk-kill-switch" (snapshot:1105–1120).
- `risk.tradesToday` **2 vs `maxDailyTrades` 20** (snapshot:1119).
- **All 8 hard limits UNCHANGED, none loosened** (snapshot:1107–1117): `maxPositionPct` 0.2, `maxGrossExposurePct` 1, `maxLeverage` 2, `maxDrawdownPct` 0.25, `maxDailyLossPct` 0.05, `maxOpenPositions` 6, `maxDailyTrades` 20, `maxOrderNotionalPct` 0.2. The `minNotionalIdr` 5000 floor is also unchanged (not one of the 8).

## 6. Market universe — source: `business-market.json` (not the snapshot)
- 28 instruments, 26 `tradable: true`, `gaps: []` empty (business-market.json:4–641).
- Standing exclusions, both `tradable: false` and unheld: **CL** — "30.4% of expected sessions missing"; **GC** — "no cached series". No new exclusion this cycle.
