# Standing Compliance Patrol — 2026-11-20 15:07

**CLEAR** — no breach; all eight hard limits UNCHANGED (none loosened).

Source `state/business-snapshot.json`: date 2026-11-20, generatedAt 1795158430918 (15:07 UTC), NAV 931,748.83 IDR.

| Limit (field = enforced) | Observed | Verdict |
|---|---|---|
| Position ≤20% NAV (`maxPositionPct` 0.2) | 139,846.23/NAV = 15.01% | UNCHANGED |
| Gross ≤100% NAV (`maxGrossExposurePct` 1) | 418,651.63 = 44.93% | UNCHANGED |
| Leverage ≤2 (`maxLeverage` 2) | 0.4493 | UNCHANGED |
| Drawdown ≤25% (`maxDrawdownPct` 0.25) | 0.06825 (6.83%) | UNCHANGED |
| Daily loss ≤5% (`maxDailyLossPct` 0.05) | no account P&L field; worst order -4.85%; switch off | UNCHANGED |
| Positions ≤6 (`maxOpenPositions` 6) | 3 | UNCHANGED |
| Trades ≤20 (`maxDailyTrades` 20) | 2 | UNCHANGED |
| Order ≤20% NAV (`maxOrderNotionalPct` 0.2) | 152,374.02/NAV = 16.35% | UNCHANGED |

`minNotionalIdr` 5000 also UNCHANGED (floor).

**Sizing:** max order `ord_mw0eheuq001` (GLD buy), `notionalIdr` 152,374.02 / NAV 931,748.83 = 16.35% (no `orderPctOfNav` field). Max position 15.01% NAV = **GLD, IWM** (139,846.23 each); AAPL 138,959.16 = 14.91%, not at max.

**Attribution:** `dailyChangePct` lives only at `order.riskApproval.measured.dailyChangePct`, not on `account` — not book P&L; no account-level daily P&L field. Worst non-null: -4.85% (`ord_mw4fm4yh011`), -4.85% (`ord_mw4fm4wv009`), -2.33% (`ord_mw2yqwl6007`) — inside 5%. All 26 orders: `riskApproval.warnings` `[]`. `risk.killSwitch` false, `risk.tradesToday` 2, `account.openPositions` 3 (AAPL/GLD/IWM).
