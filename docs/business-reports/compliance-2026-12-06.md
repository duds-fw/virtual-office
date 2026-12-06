# Compliance Report — 2026-12-06

Source snapshot: `state/business-snapshot.json` (generated 2026-12-06T01:07:32Z). Scope: trading orders placed in today's session, risk approvals carried, refusals, and risk-opening without a promoted strategy.

## Brokerage disclaimer

This office is **not a licensed broker and does not present itself as one.** It operates a simulated trading desk on paper capital (IDR 1,000,000) under an internal risk engine; no customer funds are held, no orders are routed to a live venue, and no investment advice or brokerage service is offered. Any real-capital authorisation (D14) remains a separate, unexecuted owner decision.

## 1. Orders placed today (4)

All four filled at market; each carried a `riskApproval` block with an empty `warnings` array.

| # | Order id | Symbol / market | Side | Units | Notional (IDR) | Price (IDR) | Risk approval (measured) | Backing strategy (promoted) |
|---|---|---|---|---|---|---|---|---|
| 1 | `ord_mx9uqtdr005` | GLD / etfs | buy | 0.02272079 | 145,085.26 | 6,385,572.37 | NAV 928,004.67; drawdown 7.20%; reduceOnly=true; postGross 14.95%; postLeverage 0.1518; postOpenPos 1; tradesToday 0 | `GLD-momentum-lookback30-threshold0` (promoted 1796441262088 by quality_assurance) |
| 2 | `ord_mx9uqtf0007` | GLD / etfs | sell | 0.02179925 | 139,200.70 | 6,385,572.37 | NAV 927,714.50; drawdown 7.23%; reduceOnly=null; postPosition 15.00% of NAV; postGross 29.96%; postLeverage 0.3019; postOpenPos 2; tradesToday 1 | `GLD-momentum-lookback30-threshold0` (promoted 1796441262088 by quality_assurance) |
| 3 | `ord_mx9uqtga009` | AAPL / equities | sell | 0.02179094 | 138,730.47 | 6,366,429.09 | NAV 927,436.10; drawdown 7.26%; reduceOnly=true; postGross 15.01%; postLeverage 0.1501; postOpenPos 1; tradesToday 2 | `AAPL-trend-fast10-slow20` (promoted 1796441262057 by quality_assurance) |
| 4 | `ord_mx9uqthk011` | XMRUSD / xmr | buy | 0.02693059 | 139,200.70 | 5,168,869.67 | NAV 927,158.64; drawdown 7.28%; reduceOnly=null; postPosition 15.01% of NAV; postGross 30.03%; postLeverage 0.3003; postOpenPos 2; tradesToday 3 | `XMRUSD-mean_reversion-entry2-period30` (promoted 1796441262121 by qa) |

All four approvals: `priceSource: market`; `warnings: []`; kill switch not armed (`risk.killSwitch: false`). Post-trade leverage 0.30 against limit 2.0; drawdown 7.31% against limit 25%; open positions 2 against limit 6.

## 2. Orders refused today

None. `risk.refusals: []`, `refusalCount: 0`. No order was rejected by the risk engine in this snapshot, and no order carried a non-empty `warnings` array. (Strategy-level re-validations that failed today are listed under Gaps, not as orders.)

## 3. Orders that opened risk without a promoted strategy

None. The only orders that opened new risk (reduceOnly=null) were #2 (GLD sell, `GLD-momentum-lookback30-threshold0`, status promoted) and #4 (XMRUSD buy, `XMRUSD-mean_reversion-entry2-period30`, status promoted). The two reduceOnly orders (#1 GLD buy, #3 AAPL sell) closed existing positions and did not open risk. Every risk-opening order carried a `backingStrategy` whose strategy record is `promoted`, with a recorded `promotedAt`/`promotedBy`.

## 4. Gaps found

1. **Seven strategy re-validations failed today** (recorded in each strategy's `validation.refused` at 2026-12-06T01:07:31Z), so they cannot be (re)promoted on the current record:
   - `XLE-trend-fast10-slow20` — out-of-sample sharpe -1.40 below 0.5
   - `XOM-trend-fast10-slow30` — out-of-sample sharpe 0.45 below 0.5
   - `XOM-trend-fast15-slow20` — out-of-sample sharpe -0.70 below 0.5
   - `XOM-trend-fast10-slow40` — 24 trades below 30
   - `JPM-mean_reversion-entry1-5-period10` — sharpe 0.54 below 1
   - `CL-mean_reversion-entry1-period10` — 9 out-of-sample trades below 10
   - `GLD-momentum-lookback30-threshold0-02` — out-of-sample sharpe 0.44 below 0.5
   All remain in `research` status; none drove an order today, so no order-level gap. They need re-measurement or retirement before promotion.
2. **Historical orphan-exit orders exist** (e.g. `ord_mwq1q9c9009` IWM, `ord_mwk6t684001` XOM, `ord_mwe95qfj003` GLD, `ord_mwe95qen001` NVDA) with reason "orphan exit: strategy … is not promoted" — evidence that the demotion→exit path executed, but also that previously promoted strategies later failed criteria. No such orphan exits occurred today.
3. **No risk-engine refusal exercised today** (`refusals: []`). The gate recorded approvals only; there is no evidence in this snapshot of a blocked/limit-breaching attempt being refused, which limits assurance that the refusal path was tested this session.
4. **No licensed-broker status.** This office is not a licensed broker and does not present itself as one; all figures above are simulated/paper. Real-capital trading (D14) is not in effect.

## Limits in force (for reference)

maxPositionPct 0.20 · maxGrossExposurePct 1.00 · maxLeverage 2.00 · maxDrawdownPct 0.25 · maxDailyLossPct 0.05 · maxOpenPositions 6 · maxDailyTrades 20 · minNotionalIdr 5,000 · maxOrderNotionalPct 0.20. Kill switch: not armed.