# Standing compliance patrol — 2026-11-25 02:52

Source: `state/business-snapshot.json` (generatedAt 1795575129862). Read-only patrol.

## Order evidence
- 28 orders; 28/28 carry `riskApproval`; all filled, source `desk`, matched by 28 fills.
- 2/28 approvals carry `backingStrategy` with `promotedAt`: `ord_mwu2xtwj001` (GLD) and `ord_mwn41qbt001` (IWM).
- By `riskApproval.measured.reduceOnly`: 11 reduceOnly exits (no new risk), 17 risk-opening orders (`false`/`null`).
- Promoted evidence missing on **16 of 17 risk-opening orders**; only `ord_mwu2xtwj001` is backed.

## Desk decisions
- 7 decisions: 6 `skipped`, 1 `refused`.
- Skipped "no entry signal": XOM-trend-fast10-slow30; IWM-mean_reversion-entry1-5-period10; XMRUSD-mean_reversion-entry2-period30.
- Skipped "already at target": GLD-momentum-lookback30-threshold0; AAPL-trend-fast10-slow20; GLD-momentum-lookback30-threshold0-02.
- Refused by name: `CL-mean_reversion-entry1-period10` (CL) — "data integrity: 30.9% of expected sessions missing".
- Reporting gap: `refusalCount: 0` and `refusals: []` despite that recorded CL desk refusal.

## Hard limits: configured vs observed
- maxPositionPct 0.2 vs 0.15 observed; maxGrossExposurePct 1 vs 0.30436; maxLeverage 2 vs 0.30436.
- maxDrawdownPct 0.25 vs 0.07186; maxDailyLossPct 0.05 vs net/NAV -0.00567 (worst recorded order dailyChangePct -0.04851).
- maxOpenPositions 6 vs 2 now (historical approval peak 5); maxDailyTrades 20 vs 0.
- minNotionalIdr 5000 vs smallest order 5070.14; maxOrderNotionalPct 0.2 vs max observed 0.15005.
- No limit is looser than configured; every observed value is inside its stated cap.

## Safety and strategy records
- `risk.killSwitch: false`; no live-trading or real-capital flag enabled in snapshot; orders desk/paper-only ("paper_only" notes).
- 16 strategy records; all 16 ids verified in-file; all order `strategyId`/reason references (8 distinct ids) resolve to them.
- `validation.result: "pass"` alongside nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20; XOM-trend-fast15-slow20; XOM-trend-fast10-slow40; JPM-mean_reversion-entry1-5-period10 — internally contradictory.
- Top-level `demotions: []` contradicts the 10 records carrying `demotedAt` (including those four).

## Verdict
- Verdict: risk caps and kill switch hold, but promotion evidence, refusal accounting and demotion rollup are materially incomplete.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
