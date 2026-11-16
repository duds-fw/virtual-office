# Compliance and Policy Check — 2026-11-16

Owner: broker_dealer_compliance (task task_2zgti2) · Date: 2026-11-16

## Orders placed today
None. The order ledger in /home/stocks/state/business-snapshot.json holds 21 orders, all with status "filled" — none refused — with the latest order and fill dated 2026-11-14. Every order carried a riskApproval (checkedAt + measured block) before filling.

## Risk approvals
Every approval was checked against the deterministic limits and passed: order notional ≤ 20% of NAV (maxOrderNotionalPct), post-trade gross exposure ≤ 100% of NAV (maxGrossExposurePct), post-trade leverage ≤ 2x (maxLeverage), post-trade open positions ≤ 6 (maxOpenPositions), reduceOnly respected on exits, day-change within the 5% daily-loss limit (maxDailyLossPct). No warnings were raised.

## Orders refused
None. The kill switch is OFF and no order in the ledger was refused by a rule.

## Orders that opened risk without a promoted strategy
None. Risk-opening orders were sourced from promoted strategies (e.g. IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, JPM-mean_reversion-entry1-5-period10). The GLD / NVDA entries whose reasoning referenced un-promoted strategies were reduceOnly orphan exits — risk-reducing orders, never blocked, and no open risk was opened unbacked.

## Limits
Kill switch OFF. Drawdown 6.16% of limit 25%; gross exposure 30.1% of NAV of limit 100%; leverage 0.30x of limit 2x; day loss 0% of limit 5%; open positions 2 of 6; trades today 0 of 20; single-instrument exposure ~15% of NAV of limit 20%. All clear.

## Gaps
- Orphan-exit reduceOnly GLD fill with no open GLD position to reduce (2026-11-05); flagged by the settlement patrol, escalated to desk reconciliation, no auto-correction applied.
- Failed / untradable instrument (CL) flagged in market data; failed instruments were not traded.

## Regulatory boundary
This office is not a licensed broker, investment adviser or fund manager, and does not present itself as one. Nothing produced here is a regulated activity; the reports are internal simulation reviews.

Verdict: compliance clear — no order, refusal, unbacked open, or limit breach found in the current book.
