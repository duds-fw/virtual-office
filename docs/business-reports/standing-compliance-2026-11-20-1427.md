# Standing Compliance Patrol — 2026-11-20 14:27

**Verdict: CLEAR.** No order or refusal worth noting.

Source of record: `state/business-snapshot.json` — `date` 2026-11-20, `generatedAt` 1795156030711. Account `nav` 931,748.83 IDR against `capital.amount` 1,000,000 IDR; `openPositions` 3; `risk.killSwitch` `false`; `risk.tradesToday` 2.

## Hard limits — all UNCHANGED (no limit loosened)

| Limit (source field / configured value) | Measured (source) | Status |
|---|---|---|
| One instrument ≤20% NAV (`maxPositionPct` 0.2) | largest position (GLD/IWM) `valueIdr` 139,846.23 / NAV = 15.01% | UNCHANGED — within |
| Whole book ≤100% NAV (`maxGrossExposurePct` 1) | `account.gross` 418,651.63 / NAV = 44.93% | UNCHANGED — within |
| Leverage ≤2x (`maxLeverage` 2) | `account.leverage` 0.4493 | UNCHANGED — within |
| Drawdown ≤25% (`maxDrawdownPct` 0.25) | `account.drawdownPct` 0.06825 (6.83%) | UNCHANGED — within |
| Daily loss ≤5% (`maxDailyLossPct` 0.05) | latest measured `dailyChangePct` -0.001377 (-0.14%) | UNCHANGED — within |
| ≤6 open positions (`maxOpenPositions` 6) | `account.openPositions` 3 | UNCHANGED — within |
| ≤20 trades/day (`maxDailyTrades` 20) | `risk.tradesToday` 2 | UNCHANGED — within |
| One order ≤20% NAV (`maxOrderNotionalPct` 0.2) | largest order notional 152,374.02 / NAV = 16.35% | UNCHANGED — within |

## Desk decisions / risk approval

All 26 orders carry `source` "desk", `status` "filled", and `riskApproval.warnings` empty `[]` — no risk-approval violation. No rejected or refused orders in the snapshot. No order or refusal warrants escalation.

## Kill switch

`risk.killSwitch` is `false` (off). `tradesToday` is 2, matching the fresh `riskApproval.measured.tradesToday` values (0–3 range per order).
