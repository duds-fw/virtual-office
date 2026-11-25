# Standing compliance patrol — 2026-11-25 01:42

Source: `state/business-snapshot.json` (generatedAt 1795570929852). Read-only.

## Orders and promoted evidence
- 28 orders; all 28 carry `riskApproval`.
- 2 approvals carry `backingStrategy.promotedAt`: GLD-momentum-lookback30-threshold0 (ord_mwu2xtwj001), IWM-mean_reversion-entry1-5-period10 (ord_mwn41qbt001).
- `measured.reduceOnly === true`: 11 exits. `false`/`null`: 17 risk-opening orders.
- Only 1 risk-opening order has promoted backing; the other backed order is an exit. Missing promoted evidence: 16 of 17 risk-opening orders.

## Desk decisions (7)
- skipped XOM-trend-fast10-slow30 / XOM — no entry signal.
- skipped GLD-momentum-lookback30-threshold0 / GLD — already at target.
- skipped IWM-mean_reversion-entry1-5-period10 / IWM — no entry signal.
- skipped AAPL-trend-fast10-slow20 / AAPL — already at target.
- refused CL-mean_reversion-entry1-period10 / CL — data integrity: 30.9% of expected sessions missing.
- skipped XMRUSD-mean_reversion-entry2-period30 / XMRUSD — no entry signal.
- skipped GLD-momentum-lookback30-threshold0-02 / GLD — already at target.
- Reporting gap: `refusalCount: 0`, `refusals: []`, despite the recorded CL refusal.

## Hard limits vs observed state
- maxPositionPct 0.20 vs max observed 0.150; maxGrossExposurePct 1.00 vs gross/NAV 0.304.
- maxLeverage 2 vs current 0.304, max observed 0.750.
- maxDrawdownPct 0.25 vs 0.0719.
- maxDailyLossPct 0.05 vs worst dailyChangePct -0.0485 (under, near).
- maxOpenPositions 6 vs max observed 5, current 2.
- maxDailyTrades 20 vs max observed 3, current 0.
- minNotionalIdr 5,000 vs smallest notional 5,070.14.
- maxOrderNotionalPct 0.20 vs max observed 0.15005.
- No breach; no limit shown as loosened.

## Safety and records
- `risk.killSwitch: false`; no liveTrading/realCapital keys; capital 1,000,000 IDR is book capital; notes `paper_only`. No live trading or real capital enabled.
- `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 (4 records). This contradicts top-level `demotions: []`: 10 strategies carry a non-null `demotedAt`.
- Verified all 16 strategy ids: 7 decision ids, all promotion ids (repeated batches) and order reason/`strategyId` values match records; no unknown ids.

Verdict: limits and kill switch hold, but 16 missing promoted approvals, the unreported CL refusal and the demotion-log contradiction are open compliance defects.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
