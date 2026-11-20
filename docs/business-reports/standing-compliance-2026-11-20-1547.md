# Standing Compliance Patrol — 2026-11-20

**Verdict: CLEAR** — no hard limit breached; all eight hard limits UNCHANGED.

Source: `state/business-snapshot.json` (sole authority). generatedAt: `1795160830900` (2026-11-20T07:47:10.900Z). NAV: 931,748.83 IDR.

## Hard limits (source-enforced, UNCHANGED)

| Limit | Source value | Observed | Verdict |
|---|---|---|---|
| Max single position % NAV (`maxPositionPct`) | 20% | 15.01% (GLD/IWM) | UNCHANGED |
| Max one order % NAV (`maxOrderNotionalPct`) | 20% | 16.35% (`ord_mw0eheuq001`) | UNCHANGED |
| Max gross exposure % NAV (`maxGrossExposurePct`) | 100% | 44.93% | UNCHANGED |
| Max leverage (`maxLeverage`) | 2x | 0.4493x | UNCHANGED |
| Max drawdown % (`maxDrawdownPct`) | 25% | 6.83% | UNCHANGED |
| Max daily loss % (`maxDailyLossPct`) | 5% | -4.85% (worst per-order measured) | UNCHANGED |
| Max open positions (`maxOpenPositions`) | 6 | 3 | UNCHANGED |
| Max daily trades (`maxDailyTrades`) | 20 | 2 | UNCHANGED |

These are the current source-enforced values; no limit has been loosened.

## One-order sizing & max-position list (computed from source)

- One-order check: `max(order.notionalIdr) / account.nav` = 152,374.02 / 931,748.83 = **16.35%**, order `ord_mw0eheuq001`. (There is no `orderPctOfNav` field at order level used for this check.)
- Max single position % of NAV: GLD **15.01%** and IWM **15.01%** (tied — identical valueIdr 139,846.23), AAPL **14.91%** (138,959.16). None at the 20% cap; the three are not all tied.

## Daily-loss attribution, warnings & switches

- Daily-loss: no account-level daily P&L field exists in the source, and the kill switch is off. Worst non-null per-order `riskApproval.measured.dailyChangePct` = **-4.85%** (`ord_mw4fm4yh011`), within the 5% cap. This is a per-order measurement, not the book's daily P&L.
- riskApproval warnings: 26 orders, 0 warnings.
- Kill switch: off (`risk.killSwitch: false`).
- tradesToday: 2 (limit 20). Open positions: 3 (limit 6).
