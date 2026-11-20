# Standing Compliance Patrol — 2026-11-20 16:07

**Verdict: CLEAR.** No breach. All eight hard limits are UNCHANGED at their source-enforced values and observed inside bounds.

Generated from `state/business-snapshot.json` — `generatedAt` **1795162030858** (2026-11-20T08:07:10.858Z / 16:07:10 UTC+8), snapshot date `2026-11-20`.

## Hard limits (all UNCHANGED)

| Hard limit (`risk.limits` key) | Source-enforced value | Observed | Verdict |
|---|---|---|---|
| Max single position (`maxPositionPct`) | 20% | 15.01% (GLD, IWM) | UNCHANGED — within |
| One-order notional (`maxOrderNotionalPct`) | 20% | 16.35% (`ord_mw0eheuq001`) | UNCHANGED — within |
| Gross exposure (`maxGrossExposurePct`) | 100% | 44.93% | UNCHANGED — within |
| Leverage (`maxLeverage`) | 2x | 0.4493x | UNCHANGED — within |
| Drawdown (`maxDrawdownPct`) | 25% | 6.83% | UNCHANGED — within |
| Daily loss (`maxDailyLossPct`) | 5% | no account daily-P&L field; worst measured per-order −4.85% | UNCHANGED — within |
| Open positions (`maxOpenPositions`) | 6 | 3 | UNCHANGED — within |
| Daily trades (`maxDailyTrades`) | 20 | 2 | UNCHANGED — within |

## One-order sizing and max-position symbols (computed from source)

- **One-order check:** no account-level `orderPctOfNav` field is present; computed as `max(order.notionalIdr) / account.nav` = **152,374.02 / 931,748.83 = 16.35%**, order **`ord_mw0eheuq001`** (GLD buy). 16.35% < 20% cap.
- **Max single-position % of NAV** (`position.valueIdr / account.nav`), source shows three open positions:
  - GLD — 139,846.23 / 931,748.83 = **15.01%**
  - IWM — 139,846.23 / 931,748.83 = **15.01%**
  - AAPL — 138,959.16 / 931,748.83 = **14.91%**
  - None is at the 20% cap; GLD and IWM are tied, AAPL is lower.

## Daily-loss attribution, warnings, kill switch and counts

- **Daily-loss attribution:** there is **no account-level daily P&L field** in the source. `dailyChangePct` exists only at `order.riskApproval.measured.dailyChangePct` and is not the book's daily P&L. Worst non-null measured value: **−4.85%** (`ord_mw4fm4yh011`, −0.04851372589834912), within the 5% cap. The kill switch is off, so no daily-loss breach is triggered.
- **riskApproval warnings:** **0** across all **26 orders** (every `riskApproval.warnings` array is empty).
- **Kill switch:** `risk.killSwitch = false` (off).
- **tradesToday:** **2 / 20** (`risk.tradesToday`).
- **Open positions:** **3 / 6** (`account.openPositions`).

All figures above trace to `state/business-snapshot.json` (`account`, `positions`, `orders[].notionalIdr`, `orders[].riskApproval`, `risk`). Source hard limits are restated UNCHANGED; none is looser than enforced.
