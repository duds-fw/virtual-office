# Compliance Report — 2026-12-10

Source snapshot: `state/business-snapshot.json` (date 2026-12-10, generated 2026-12-10T00:08:39Z). NAV: IDR 910,745.92. Scope: trading orders placed in today's session, risk approvals carried, refusals, risk-opening without a promoted strategy, and gaps.

## Brokerage disclaimer

This office is **not a licensed broker and does not present itself as one.** It operates a simulated trading desk on paper capital (IDR 1,000,000) under an internal risk engine; no customer funds are held, no orders are routed to a live venue, and no investment advice or brokerage service is offered. Any real-capital authorisation (D14) remains a separate, unexecuted owner decision. Nothing below should be read as a regulated activity or as a broker/dealer attestation.

## 1. Orders placed today (2026-12-10)

None. `risk.tradesToday` is 0 and no order in the snapshot carries a `createdAt` on 2026-12-10 (the newest order, `ord_mxfxk0h9001`, was created 2026-12-09T09:33:00Z). Consequently no risk approval was exercised in today's session and there is no today-dated risk-approval block to attest.

Most recent order in the snapshot (reference, created 2026-12-09T09:33:00Z) for context:

| Field | Value |
|---|---|
| Order id | `ord_mxfxk0h9001` |
| Symbol / market | AAPL / equities |
| Side / type | buy / market |
| Units | 0.02097894 |
| Notional (IDR) | 136,652.88 |
| Price (IDR) | 6,513,811.90 |
| Reason | AAPL-trend-fast10-slow20: target weight 1.00 |
| Status | filled |
| Risk approval (measured) | NAV 911,019.22; drawdown 8.90%; reduceOnly null; dailyChangePct +0.0011; orderPctOfNav 0.15; postPositionPctOfNav 0.15; postGrossPctOfNav 0.3017; postLeverage 0.3028; postOpenPositions 2; tradesToday 0; warnings [] |
| Backing strategy (promoted) | AAPL-trend-fast10-slow20 (promotedAt 1796808779957, by quality_assurance) |

Approval detail: `priceSource: market`; `warnings: []`; kill switch not armed. Post-trade leverage 0.30 against limit 2.0; drawdown 8.90% against limit 25%; open positions 2 against limit 6; notional 15.00% of NAV against `maxOrderNotionalPct` 20%. The order opened AAPL risk under a promoted strategy.

## 2. Orders refused today

None. No order was rejected by the risk engine in this snapshot and no order carried a non-empty `warnings` array; `refusals` is empty.

Strategy-level re-validations refused today (recorded in each strategy's `validation.refused` at 2026-12-10T00:08:39Z). These are not orders, but they are refusals the risk/validation gate issued today and are listed for audit completeness:

| Strategy | Failure |
|---|---|
| XLE-trend-fast10-slow20 | out-of-sample sharpe -1.27 below 0.5 |
| XOM-trend-fast10-slow30 | out-of-sample sharpe 0.34 below 0.5 |
| XOM-trend-fast15-slow20 | out-of-sample sharpe -0.60 below 0.5 |
| XOM-trend-fast10-slow40 | 24 trades below 30 |
| JPM-mean_reversion-entry1-5-period10 | sharpe 0.52 below 1; out-of-sample sharpe 0.48 below 0.5 |
| CL-mean_reversion-entry1-period10 | 7 out-of-sample trades below 10 |
| GLD-momentum-lookback30-threshold0-02 | out-of-sample sharpe 0.41 below 0.5 |

All seven remain in `research` status and drove no order today.

## 3. Orders that opened risk without a promoted strategy

None. There were no risk-opening orders today (Section 1), so the invariant holds vacuously for today's session. Across the book, both open positions are backed by promoted strategies: GLD short (`GLD-momentum-lookback30-threshold0`, promoted) and AAPL long (`AAPL-trend-fast10-slow20`, promoted). The only order in the recent window that touched XMRUSD (`ord_mxbb9tmy001`, 2026-12-06) was `reduceOnly` and closed an existing position, so it opened no risk; it carried `backingStrategy.id: null` / `strategyId: null` because `XMRUSD-mean_reversion-entry2-period30` was not promoted at the time.

## 4. Gaps found

1. **Empty today-session.** No order and no risk approval exercised on 2026-12-10 (`tradesToday: 0`), so today's compliance attestation covers no live refusal exercise. The risk-engine refusal path was not demonstrated this session, which limits assurance that a limit-breaching attempt would have been blocked (carried from 2026-12-07).
2. **Stale `pass` beside fresh refusal.** Seven strategies still carry `validation.result: "pass"` from earlier measurements while also carrying a fresh `validation.refused` block dated today (XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10, CL-mean_reversion-entry1-period10, GLD-momentum-lookback30-threshold0-02). The audit trail is contradictory for those rows.
3. **XMRUSD flip-flop.** `XMRUSD-mean_reversion-entry2-period30` was demoted at 1796529489155 and re-promoted at 1796861319031 (today). The orphan exit `ord_mxbb9tmy001` occurred in the demoted window and left no XMR position, so the re-promotion currently has no live exposure to manage. Review whether the demotion/re-promotion cycle needs a re-entry rule (carried from 2026-12-07).
4. **Promotion-at-entry not evidenced (AAPL).** The open AAPL position's historical entry `ord_mwd8hwod005` (2026-11-12) predates the strategy's `promotedAt` stamp (2026-11-24T00:32:09Z), so promotion-at-entry is not evidenced for that position. The current live AAPL exposure (`ord_mxfxk0h9001`, 2026-12-09) is post-promotion, but the earlier entry remains in the trail.
5. **Missing audit fields on older orders.** Orders created before the December backing-strategy field was added carry no `backingStrategy` / `strategyId`, so they cannot be tied to a promoted strategy in their own record (all 27+ historical orders in the pre-December ledger lack the field).
6. **Promoted-at stamp drift (AAPL).** `AAPL-trend-fast10-slow20` shows `promotedAt` 1796861318956 (today 00:08:38Z) while the most recent AAPL order carried `strategyPromotedAt` 1796808779957 (2026-12-09T09:32:59Z), with no `demotedAt` record. The promotion stamp moved without a demotion, weakening the audit link between order and promoted strategy.
7. **No licensed-broker status.** This office is not a licensed broker and does not present itself as one; all figures above are simulated/paper. Real-capital trading (D14) is not in effect.

## Limits in force (for reference)

maxPositionPct 0.20 · maxGrossExposurePct 1.00 · maxLeverage 2.00 · maxDrawdownPct 0.25 · maxDailyLossPct 0.05 · maxOpenPositions 6 · maxDailyTrades 20 · minNotionalIdr 5,000 · maxOrderNotionalPct 0.20. Kill switch: not armed. Trades today: 0. Open positions: 2 (GLD short, AAPL long). NAV: IDR 910,745.92. Drawdown: 8.93%. Promoted strategies: 4 (GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30).