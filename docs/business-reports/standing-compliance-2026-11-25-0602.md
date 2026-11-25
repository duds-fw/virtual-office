# Standing compliance patrol — 2026-11-25 06:02

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795586529835.

## Promoted evidence (all 28 orders)
- 28/28 orders carry `riskApproval`; 2 carry `backingStrategy.promotedAt`.
- `measured.reduceOnly: true`: 11 exits. `null`/`false`: 17 risk-opening orders.
- Missing promoted evidence: **16 of 17 risk-opening orders** (only `ord_mwu2xtwj001`, reduceOnly false, has `promotedAt: 1795154863611`) and **10 of 11 exits** (`ord_mwn41qbt001` has promoted evidence but is a reduceOnly exit).
- Total missing: **26 of 28 orders** (16 openings + 10 exits). Prior 15/17 count was wrong; reference breakdown confirmed.

## Desk decisions (7)
- Skipped — no entry signal: `XOM-trend-fast10-slow30`, `IWM-mean_reversion-entry1-5-period10`, `XMRUSD-mean_reversion-entry2-period30`.
- Skipped — already at target: `GLD-momentum-lookback30-threshold0`, `AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0-02`.
- Refused — `CL-mean_reversion-entry1-period10`: "data integrity: 30.7% of expected sessions missing".

## Hard limits vs observed state
- Position 0.20 vs max observed postPosition 0.15; gross 1.00 vs max postGross 0.7496; leverage 2.00 vs max postLeverage 0.7496.
- Drawdown 0.25 vs observed 0.0666; daily loss 0.05 vs net -15.10 on NAV 933,396 (~0.0016%); daily trades 20 vs `tradesToday: 0`.
- Open positions 6 vs 2 current and max measured postOpenPositions 5; min notional 5,000 vs smallest order 5,070.14; max order 0.20 vs max orderPctOfNav 0.1501. No breach; no limit loosened.

## Safety and reporting gaps
- `risk.killSwitch: false`; no live-trading or real-capital enablement present; simulated 1,000,000 IDR book, all orders source `desk`, status `filled`.
- `refusals: []`, `refusalCount: 0` conflicts with the recorded CL desk refusal by name — reporting gap.
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. This contradicts top-level `demotions: []`; six further strategies also carry `demotedAt`.

## Strategy ids verified against file (16)
- `XLE-trend-fast10-slow20`, `XLE-trend-fast10-slow30`, `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`
- `NVDA-mean_reversion-entry1-period20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-period30`
- `IWM-mean_reversion-entry1-5-period10`, `JPM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XOM-trend-fast30-slow40`
- `CL-mean_reversion-entry1-period10`, `CL-mean_reversion-entry1-5-period10`, `XMRUSD-mean_reversion-entry2-period30`, `GLD-momentum-lookback30-threshold0-02`
- All decision and promotion ids resolve to these 16 records.

Verdict: limits and kill switch hold, but promoted-evidence, refusal-count and demotion records are inconsistent and require correction.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
