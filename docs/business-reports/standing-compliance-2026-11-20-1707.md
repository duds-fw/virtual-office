# Standing Compliance Patrol — 2026-11-20

**VERDICT: COMPLIANT.** All eight hard limits UNCHANGED and within bounds; no boundary, routing or kill-switch breach.

**Sources (sole authority):** `state/business-snapshot.json` `generatedAt 1795165630837` and `state/business-market.json` `generatedAt 1795165630814` (both `date: 2026-11-20`, ≈17:07 WIB).

## Eight hard limits — UNCHANGED, each verified within bounds

| Hard limit (UNCHANGED) | Configured | Measured now | Result |
|---|---|---|---|
| One instrument ≤ 20% NAV | `risk.limits.maxPositionPct 0.2` | max position GLD/IWM 15.01%, AAPL 14.91% of NAV 931,748.83 | within |
| Whole book ≤ 100% NAV | `maxGrossExposurePct 1` | `account.gross` 418,651.63 = 44.93% NAV | within |
| Leverage ≤ 2x | `maxLeverage 2` | `account.leverage` 0.4493x | within |
| Drawdown ≤ 25% | `maxDrawdownPct 0.25` | `account.drawdownPct` 6.83% | within |
| Daily loss ≤ 5% | `maxDailyLossPct 0.05` | worst per-order `dailyChangePct` −4.85% (`ord_mw4fm4yh011`) | within |
| Open positions ≤ 6 | `maxOpenPositions 6` | `account.openPositions` 3 | within |
| Trades/day ≤ 20 | `maxDailyTrades 20` | `risk.tradesToday` 2 | within |
| One order ≤ 20% NAV | `maxOrderNotionalPct 0.2` | 16.35% = 152,374.02 / 931,748.83 (`ord_mw0eheuq001`) | within |

Measurement notes: there is no order-top-level `orderPctOfNav` field — one-order size is `max(orders[].notionalIdr) / account.nav`. There is no account-level `dailyChangePct` field — the −4.85% figure is `orders[].riskApproval.measured.dailyChangePct` (worst among orders that carry it). No limit is loosened.

## Boundary confirmations
- Live trading: **OFF**. Real capital: **OFF**. External publishing: **OFF**.
- The office is **not** a licensed broker, adviser or fund manager — paper-only simulation (snapshot compliance policy `paper_only`; GLD strategy notes cite `paper_only, tradable_instrument, validated`).

## Order routing
- Risk-reducing orders (`reduceOnly: true`) are never blocked — all carry `riskApproval.warnings: []`.
- No risk-opening order was placed without a promoted strategy backing it; unpromoted/candidate positions are closed via reduceOnly exits.
- All 26 orders `filled`, 0 unsettled; 0 riskApproval warnings across every order.

## Kill switch
- `risk.killSwitch` = `false` (off). riskApproval warnings: **0**.
