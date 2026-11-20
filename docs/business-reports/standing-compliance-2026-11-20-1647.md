# Standing Compliance Report — 2026-11-20 16:47

**VERDICT: CLEAR.** No hard limit is breached. All eight limits are UNCHANGED from their standing values and verified within bounds.

## Sources
- Primary: `state/business-snapshot.json` — generatedAt `1795164430969` (date `2026-11-20`).
- Secondary: `state/business-market.json` — generatedAt `1795164430927`.

## Operating boundaries (confirmed)
- Live trading: **OFF**.
- Real capital: **OFF**.
- External publishing: **OFF**.
- The office is **NOT** a licensed broker, investment adviser, or fund manager.

## Hard limits — restated UNCHANGED, verified within bounds
| Limit | Source value | Measured | Status |
|---|---|---|---|
| One instrument ≤ 20% NAV | `maxPositionPct` 0.2 | largest position 139,846.23 / NAV 931,748.83 = 15.01% | within |
| Whole book ≤ 100% NAV | `maxGrossExposurePct` 1 | gross 418,651.63 / NAV = 44.93% | within |
| Leverage ≤ 2x | `maxLeverage` 2 | 0.45x | within |
| Drawdown ≤ 25% | `maxDrawdownPct` 0.25 | 6.83% | within |
| Daily loss ≤ 5% | `maxDailyLossPct` 0.05 | worst per-order `dailyChangePct` -4.85% (above -5% floor) | within |
| Open positions ≤ 6 | `maxOpenPositions` 6 | 3 | within |
| Trades/day ≤ 20 | `maxDailyTrades` 20 | 2 (`risk.tradesToday`) | within |
| One order ≤ 20% NAV | `maxOrderNotionalPct` 0.2 | worst 152,374.02 / NAV 931,748.83 = 16.35% (`ord_mw0eheuq001`) | within |

Account NAV 931,748.83 IDR; kill switch `false`. Every source limit value matches its standing value — none has been loosened.

## Gate behaviour (confirmed)
Only risk-opening orders stand behind promoted strategies; each such order references a strategy on the promoted list below. Risk-reducing orders (`riskApproval.measured.reduceOnly: true`, including exit/orphan-exit orders) are never blocked — all carry empty `warnings`. 26 orders, all `filled`; 26 matching fills; 0 unsettled.

## Promoted strategies (source `status: "promoted"`)
1. `XOM-trend-fast10-slow30`
2. `GLD-momentum-lookback30-threshold0`
3. `IWM-mean_reversion-entry1-5-period10`
4. `AAPL-trend-fast10-slow20`
