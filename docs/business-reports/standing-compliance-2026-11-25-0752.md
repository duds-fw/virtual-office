# Standing compliance patrol — 2026-11-25 07:52

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795593129858. Read-only patrol.

## Promoted evidence on orders
- 28 orders total; all 28 carry `riskApproval`.
- Only 2 carry `backingStrategy.promotedAt`: ord_mwu2xtwj001 (`reduceOnly: false`, risk-opening) and ord_mwn41qbt001 (`reduceOnly: true`, exit).
- Risk-opening orders (`reduceOnly` null/false): 17. Missing promoted evidence: **16 of 17** — only ord_mwu2xtwj001 has it. The earlier 15-of-17 count was wrong.
- Reduce-only exits: 11, missing promoted evidence: 10 (ord_mwn41qbt001 has it).
- Total missing promoted evidence: **26 of 28 orders** (16 openings + 10 exits).

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target
- CL-mean_reversion-entry1-period10 / CL — **refused**: "data integrity: 30.7% of expected sessions missing"
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target

## Hard limits vs observed state
- Kill switch off (`risk.killSwitch: false`); no live-trading or real-capital enablement in the snapshot; simulated book, capital IDR 1,000,000, all orders `source: desk`.
- maxPositionPct 0.2 vs 0.1507 observed; maxOrderNotionalPct 0.2 vs 0.1501; minNotionalIdr 5000 vs 5070.14 smallest order — all inside.
- maxGrossExposurePct 1 and maxLeverage 2 vs 0.3014 current (worst recorded post-trade 0.7496) — inside.
- maxDrawdownPct 0.25 vs 0.0666; maxDailyLossPct 0.05 vs worst recorded dailyChangePct -0.0485; maxOpenPositions 6 vs 2 (peak 5); maxDailyTrades 20 vs 0 (peak 3) — inside. No limit is looser than recorded and none is breached.

## Reporting gaps
- `refusalCount: 0` and `refusals: []` conflict with the recorded CL refusal above — refusal not counted.
- `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20 (OOS -0.97, demoted 1794261521858); XOM-trend-fast15-slow20 (OOS -0.24, demoted 1794468977279); XOM-trend-fast10-slow40 (OOS 0.40 and 24 trades, demoted 1794261521872); JPM-mean_reversion-entry1-5-period10 (sharpe 0.55 below 1, demoted 1794977870840). Top-level `demotions: []` contradicts those four demotedAt values.
- Sharpe 0.55 refusal verified as JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20 (AAPL: pass, no `refused`, demotedAt null).

Verdict: hard limits and kill switch hold, but promotion evidence, refusal accounting and demotion ledger are inconsistent and need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
