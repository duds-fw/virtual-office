# Compliance Report — 2026-12-07

Source snapshot: `state/business-snapshot.json` (generated 2026-12-07T17:19:49Z). NAV: IDR 910,028.72. Scope: trading orders placed in today's session, risk approvals carried, refusals, and risk-opening without a promoted strategy.

## Brokerage disclaimer

This office is **not a licensed broker and does not present itself as one.** It operates a simulated trading desk on paper capital (IDR 1,000,000) under an internal risk engine; no customer funds are held, no orders are routed to a live venue, and no investment advice or brokerage service is offered. Any real-capital authorisation (D14) remains a separate, unexecuted owner decision.

## 1. Orders placed today (1)

One order filled at market; it carried a `riskApproval` block with an empty `warnings` array.

| # | Order id | Symbol / market | Side | Units | Notional (IDR) | % of NAV | Price (IDR) | Risk approval (measured) | Backing strategy (promoted) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `ord_mxbb9tmy001` | XMRUSD / xmr | sell | 0.02693059 | 122,594.37 | 13.47% | 4,552,235.17 | NAV 910,273.91; drawdown 8.97%; reduceOnly=true; postPosition 0%; postGross 15.29%; postLeverage 0.1529; postOpenPos 1; tradesToday 0 | none (strategy not promoted) |

Approval detail: `priceSource: market`; `warnings: []`; kill switch not armed (`risk.killSwitch: false`). Post-trade leverage 0.15 against limit 2.0; drawdown 8.97% against limit 25%; open positions 1 against limit 6; notional 13.47% of NAV against `maxOrderNotionalPct` 20%. The order was `reduceOnly`, i.e. it closed the XMRUSD position rather than opening new risk.

## 2. Orders refused today

None. No order was rejected by the risk engine in this snapshot and no order carried a non-empty `warnings` array. (Strategy-level re-validations that failed today are listed under Gaps, not as orders.)

## 3. Orders that opened risk without a promoted strategy

None. The only order today was reduce-only and closed an existing position, so it did not open risk. Of the four strategies currently `promoted` (`GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XMRUSD-mean_reversion-entry2-period30`), none had a risk-opening order today; the single live position is GLD at 15.30% of NAV, opened under a promoted strategy.

## 4. Gaps found

1. **Orphan-exit audit linkage.** `ord_mxbb9tmy001` (XMRUSD sell) carried `backingStrategy.id: null` and `strategyId: null` because `XMRUSD-mean_reversion-entry2-period30` was not promoted at the time. The exit was reduce-only, so no unapproved risk was opened, but the order cannot be tied to a promoted strategy in the audit trail. This is the same demotion-to-exit path seen in historical orphan exits (`ord_mwq1q9c9009` IWM, `ord_mwk6t684001` XOM, `ord_mwe95qfj003` GLD, `ord_mwe95qen001` NVDA).
2. **Strategy flip-flop.** `XMRUSD-mean_reversion-entry2-period30` was demoted at 1796529489155 and re-promoted at 1796663989145; the orphan exit at 1796529489226 occurred in between and left no XMR position, so the re-promotion currently has no live exposure to manage. Review whether the demotion/re-promotion cycle needs a re-entry rule.
3. **Seven strategy re-validations failed today** (recorded in each strategy's `validation.refused` at 2026-12-07T17:19:49Z):
   - `XLE-trend-fast10-slow20` — out-of-sample sharpe -1.40 below 0.5
   - `XOM-trend-fast10-slow30` — out-of-sample sharpe 0.45 below 0.5
   - `XOM-trend-fast15-slow20` — out-of-sample sharpe -0.70 below 0.5
   - `XOM-trend-fast10-slow40` — 24 trades below 30
   - `JPM-mean_reversion-entry1-5-period10` — sharpe 0.54 below 1
   - `CL-mean_reversion-entry1-period10` — 9 out-of-sample trades below 10
   - `GLD-momentum-lookback30-threshold0-02` — out-of-sample sharpe 0.44 below 0.5
   All remain in `research` status; none drove an order today. They need re-measurement or retirement before promotion.
4. **No risk-engine refusal exercised today.** The snapshot records no refusals (`refusals: []`), so the refusal path was not demonstrated this session, which limits assurance that a limit-breaching attempt would have been blocked.
5. **No licensed-broker status.** This office is not a licensed broker and does not present itself as one; all figures above are simulated/paper. Real-capital trading (D14) is not in effect.

## Limits in force (for reference)

maxPositionPct 0.20 · maxGrossExposurePct 1.00 · maxLeverage 2.00 · maxDrawdownPct 0.25 · maxDailyLossPct 0.05 · maxOpenPositions 6 · maxDailyTrades 20 · minNotionalIdr 5,000 · maxOrderNotionalPct 0.20. Kill switch: not armed. Trades today: 0.