# Standing Compliance Patrol — 2026-11-20 14:47

**Verdict: CLEAR.** No order or refusal worth noting.

Source: `state/business-snapshot.json` — `date` 2026-11-20, `generatedAt` 1795157230863.
Reference NAV: 931,748.83 IDR (`account.nav`).

## Eight hard limits — all UNCHANGED

| Limit (source `risk.limits`) | Enforced | Observed | Verdict |
|---|---|---|---|
| One instrument ≤ 20% NAV (`maxPositionPct`) | 0.20 | 15.01% — max position 139,846.23 (`GLD`/`IWM`; AAPL 14.91%) | UNCHANGED |
| Whole book ≤ 100% NAV (`maxGrossExposurePct`) | 1.00 | 44.93% — gross 418,651.63 | UNCHANGED |
| Leverage ≤ 2x (`maxLeverage`) | 2.00 | 0.45x (`account.leverage` 0.4493) | UNCHANGED |
| Drawdown ≤ 25% (`maxDrawdownPct`) | 0.25 | 6.83% (`account.drawdownPct` 0.06825) | UNCHANGED |
| Daily loss ≤ 5% (`maxDailyLossPct`) | 0.05 | No account-level daily P&L field; worst per-order `riskApproval.measured.dailyChangePct` -4.85%, within cap; kill switch off | UNCHANGED |
| Open positions ≤ 6 (`maxOpenPositions`) | 6 | 3 (`account.openPositions`) | UNCHANGED |
| Trades/day ≤ 20 (`maxDailyTrades`) | 20 | 2 (`risk.tradesToday`) | UNCHANGED |
| One order ≤ 20% NAV (`maxOrderNotionalPct`) | 0.20 | 16.35% — max `order.notionalIdr` 152,374.02 / NAV 931,748.83 | UNCHANGED |

One-order check computed as max `order.notionalIdr` / `account.nav` (no `orderPctOfNav` on orders). Largest notional is `ord_mw0eheuq001` (GLD buy), 152,374.02 IDR.

## Risk approvals, kill switch, activity

- **riskApproval warnings on desk decisions:** none. Every order has `source: "desk"` and `riskApproval.warnings: []`.
- **Kill switch:** OFF (`risk.killSwitch: false`).
- **Trades today:** 2 (`risk.tradesToday: 2`), within the 20/day cap.
- **Orders:** all orders on record are `status: "filled"`; no rejected, blocked, or refusal entries. (Some are `reduceOnly` "orphan exit" closes of non-promoted strategies — normal compliance behaviour.)

All eight hard limits are UNCHANGED; none has been loosened.
