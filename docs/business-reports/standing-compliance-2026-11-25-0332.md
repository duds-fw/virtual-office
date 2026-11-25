# Standing compliance patrol — 2026-11-25 03:32

Snapshot: `/home/stocks/state/business-snapshot.json`, generatedAt `1795577529871`.

## Order evidence
- 28/28 orders carry `riskApproval`.
- 2/28 approvals carry `backingStrategy.promotedAt` (ord_mwu2xtwj001 GLD; ord_mwn41qbt001 IWM).
- `riskApproval.measured.reduceOnly`: 11 true exits, 17 risk-opening (4 false + 13 null).
- Risk-opening with promoted backing: 1; missing promoted evidence: **16 of 17** (28 - 11 = 17; 17 - 1 = 16).
- 10 of the 11 reduce-only exits lack backing; they are not risk-opening orders.

## Hard limits vs observed state (no limit loosened)
- maxPositionPct 0.2 vs 0.1507 (AAPL) / 0.1507 (GLD); maxGrossExposurePct 1 vs 0.3014; maxLeverage 2 vs 0.3014.
- maxDrawdownPct 0.25 vs 0.0666; maxDailyLossPct 0.05 vs -0.0016% (net -15.10 / NAV).
- maxOpenPositions 6 vs 2; maxDailyTrades 20 vs 0; minNotionalIdr 5000 vs smallest order 5070.14.
- maxOrderNotionalPct 0.2 vs largest observed orderPctOfNav 0.15014; worst post leverage 0.75, post positions 5.
- `risk.killSwitch: false`; no live-trading or real-capital flag in snapshot; notes say `paper_only`; simulated book only.

## Desk decisions (7)
- XOM-trend-fast10-slow30 — skipped — no entry signal.
- GLD-momentum-lookback30-threshold0 — skipped — already at target.
- IWM-mean_reversion-entry1-5-period10 — skipped — no entry signal.
- AAPL-trend-fast10-slow20 — skipped — already at target.
- CL-mean_reversion-entry1-period10 (CL 10-bar mean reversion entry1 period10) — refused — data integrity: 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 — skipped — no entry signal.
- GLD-momentum-lookback30-threshold0-02 — skipped — already at target.

## Reporting gaps
- `refusalCount: 0` and `refusals: []` vs the recorded CL desk refusal above: reporting gap.
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt` on 4 research records: XLE-trend-fast10-slow20; XOM-trend-fast15-slow20; XOM-trend-fast10-slow40; JPM-mean_reversion-entry1-5-period10. This contradicts top-level `demotions: []` (10 records carry `demotedAt`).
- 16 strategy records; every id used in decisions, promotions, order `strategyId`/`backingStrategy` and order reasons resolves in the file; no orphan ids.

Verdict: Simulated book stays inside every stated hard limit, but promoted-evidence, refusal and demotion reporting gaps remain open.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
