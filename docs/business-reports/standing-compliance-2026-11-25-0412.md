# Standing compliance patrol — 2026-11-25 04:12

Source: `state/business-snapshot.json`, generatedAt 1795579929869. Read-only check against the office's own rules.

## Orders and promotion evidence
- 28 orders; all 28 carry `riskApproval`. Only 2 carry `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (1795154863611) and `ord_mwn41qbt001` (1795066165915).
- `measured.reduceOnly: true` on 11 orders (reduce-only exits); 17 are risk-opening (`false` or `null`).
- Risk-opening missing promoted evidence: **16 of 17** (verified); only `ord_mwu2xtwj001` has it. All orders: 26 missing (16 risk-opening + 10 exits).

## Desk decisions (7, all with action and reason)
- `XOM-trend-fast10-slow30` / XOM — skipped, "no entry signal".
- `GLD-momentum-lookback30-threshold0` / GLD — skipped, "already at target".
- `IWM-mean_reversion-entry1-5-period10` / IWM — skipped, "no entry signal".
- `AAPL-trend-fast10-slow20` / AAPL — skipped, "already at target".
- `CL-mean_reversion-entry1-period10` / CL — **refused**: "data integrity: 30.7% of expected sessions missing" (desk refusal by name, despite its promoted/pass status).
- `XMRUSD-mean_reversion-entry2-period30` / XMRUSD — skipped, "no entry signal".
- `GLD-momentum-lookback30-threshold0-02` / GLD — skipped, "already at target".

## Hard limits vs observed state (none loosened)
- position 0.2 vs 0.1507 max; gross 1 vs 0.3014; leverage 2 vs 0.3014; drawdown 0.25 vs 0.0666; daily loss 0.05 vs ~0.000016; open positions 6 vs 2; daily trades 20 vs 0; min notional 5000 IDR vs 5070.14 smallest; max order 0.2 NAV vs 0.1501 largest. All within policy.
- `risk.killSwitch: false`; no live-trading or real-capital enablement in snapshot; simulated IDR book, orders `source: desk`, all filled and mirrored by 28 fills.
- Reporting gap: `refusalCount: 0` and `refusals: []` despite the recorded CL desk refusal.

## Validation and demotion consistency
- Four `validation.result: "pass"` records also carry nested `validation.refused` plus `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10` (refused 04:12:09Z). Passes contradict nested refusals.
- Yes, this contradicts top-level `demotions: []`: four per-record demotion timestamps, no ledger entry.

## ID verification
- 16 strategy records. All 7 decision ids, both order `strategyId`s, every strategy named in order reasons, and all 5 distinct promotion ids resolve to records in `strategies[]`; no orphan ids.

Verdict: limits and kill switch hold, but promotion evidence, refusal accounting and demotion bookkeeping are incomplete.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
