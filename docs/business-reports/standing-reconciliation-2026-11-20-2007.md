# Standing settlement reconciliation — 2026-11-20 20:07

**Verdict: CLEAR** — no discrepancy. Orders, fills, account identities, sizing, risk limits and promoted strategies all reconcile to source; nothing loosened.

**Sources / timestamps.** `/home/stocks/state/business-snapshot.json`: `date` 2026-11-20, `generatedAt` 1795176430894 (sole authority for every figure below). This re-run reads that snapshot fresh; where it differs from the locked baseline, the source wins. It does not differ: the account, order, fill, risk and strategy figures are byte-identical to the locked baseline, including the four promoted `promotedAt` stamps (below). Nothing moved since that baseline.

## 2. Order / fill reconciliation
- `orders` (snapshot:48–816): 26 entries, 26 distinct ids, every one `status: filled` — **0 open or unsettled orders**.
- `fills` (snapshot:817–1104): 26 entries, 26 distinct fill ids and 26 distinct `orderId`s. Exact **1:1 match**: each `fill.orderId` maps to one `order.id` and vice versa; no orphan fill, no unfilled order.
- `account.openPositions` 3: AAPL buy, GLD sell, IWM buy (snapshot:19–47).

## 3. Account identities
- NAV 931,748.8267951786 = cash 792,789.663604439 + net 138,959.1631907396 (snapshot:9–12) — exact.
- Gross 418,651.6267074031 = sum of the 3 `positions[].valueIdr` (snapshot:19–46): AAPL 138,959.1631907396 + GLD 139,846.23175833176 + IWM 139,846.23175833176 — exact.
- Net 138,959.1631907396 = longs (AAPL + IWM = 278,805.39494907136) − short (GLD 139,846.23175833176) — exact.
- `realizedPnl` −59,725.28317502786 and `feesPaid` 6,637.6737125798945 (snapshot:14–15; fields `account.realizedPnl` and `account.feesPaid`).
- `unrealisedPnlIdr` (British spelling): AAPL −1,888.2163172140265; GLD 0; IWM 0. `leverage` 0.4493181152128599 = gross/NAV (0.4493x); `drawdownPct` 0.06825117320482142 (6.83%).

## 4. One-order sizing and daily change
- Largest single order: **`ord_mw0eheuq001`** (GLD buy), `notionalIdr` 152,374.02308076035 (snapshot:669–679). There is **no top-level `orderPctOfNav`**; computed 152,374.02308076035 / NAV 931,748.8267951786 = **16.3536%**, inside `maxOrderNotionalPct` 0.2. A nested `riskApproval.measured.orderPctOfNav` exists on some orders only and is not used as the account figure.
- Smallest single order: **`ord_mw1i3kdg001`** (XOM buy), `notionalIdr` 5,383.523802494726 (snapshot:609–619) — clears the `minNotionalIdr` 5000 floor.
- Worst per-order daily change: **`ord_mw4fm4yh011`** (IWM buy), `riskApproval.measured.dailyChangePct` −0.04851372589834912 = **−4.85%** (snapshot:461–488). There is **no account-level `dailyChangePct`** field; this value is per-order only.
- Largest position 139,846.23175833176 / NAV = 15.01% of NAV, inside the 20% position cap (GLD and IWM tied); AAPL 138,959.1631907396 / NAV = 14.91%. **None at the 20% cap.**

## 5. Risk controls
- `riskApproval.warnings` is `[]` on all 26 orders → **0 warnings**.
- `risk.killSwitch` false; `killSwitchFile` "risk-kill-switch" (snapshot:1105–1120).
- `risk.tradesToday` **2 vs `maxDailyTrades` 20** (snapshot:1119).
- **All 10 hard-limit fields UNCHANGED, none loosened** (snapshot:1107–1117): `maxPositionPct` 0.2, `maxGrossExposurePct` 1, `maxLeverage` 2, `maxDrawdownPct` 0.25, `maxDailyLossPct` 0.05, `maxOpenPositions` 6, `maxDailyTrades` 20, `minNotionalIdr` 5000, `maxOrderNotionalPct` 0.2, `killSwitchFile` "risk-kill-switch". Open positions 3/6 and trades 2/20 remain well inside caps.

## 6. Promoted strategies — source: snapshot
- 4 strategies carry `status: promoted`, matching the locked baseline: **XOM-trend-fast10-slow30** `promotedAt` 1795176430531; **IWM-mean_reversion-entry1-5-period10** `promotedAt` 1795176430524; **AAPL-trend-fast10-slow20** `promotedAt` 1795176430520; **GLD-momentum-lookback30-threshold0** `promotedAt` 1795154863611 (older stamp, retained).
- These four `promotedAt` stamps are source values read fresh and are byte-identical to the locked baseline — no promotion moved since that baseline. GLD stays the older retained stamp; the other three carry the fresh cycle stamps.
- Each has a non-null `promotedAt` newer than any historical `demotedAt` (XOM and GLD retain earlier demotion stamps 1794261521863 / 1794261521867; IWM and AAPL are `demotedAt: null`) — none currently demoted. No fifth promoted strategy; `promotions` and `demotions` are both `[]` (snapshot:2347–2348).
- `decisions` (snapshot:2321–2346): 4 entries, all `action: skipped` for those same 4 strategies — no order generated this cycle, consistent with the unchanged position set.
