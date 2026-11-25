# Standing compliance patrol — 2026-11-25 12:42

Source: `state/business-snapshot.json`, generatedAt 1795610529883. All 28 order records reviewed individually.

## Promoted-evidence audit
- 28/28 orders carry `riskApproval`; 2/28 carry `backingStrategy.promotedAt`.
- `measured.reduceOnly=true`: 11 exits. `false` or `null`: 17 risk-opening orders.
- Risk-opening missing promoted evidence: **16 of 17**. Only `ord_mwu2xtwj001` has `promotedAt` (1795154863611, out-of-sample-validation).
- Reduce-only exits missing promoted evidence: **10 of 11**. `ord_mwn41qbt001` has `promotedAt` (1795066165915) but is an exit, not an opening.
- Total missing: **26 of 28** (16 openings + 10 exits). The earlier "15 of 17" count was wrong; reference breakdown confirmed.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped, "no entry signal".
2. GLD-momentum-lookback30-threshold0 / GLD — skipped, "already at target".
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped, "no entry signal".
4. AAPL-trend-fast10-slow20 / AAPL — skipped, "already at target".
5. CL-mean_reversion-entry1-period10 / CL — **refused**: "data integrity: 30.7% of expected sessions missing".
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped, "no entry signal".
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped, "already at target".
- Reporting gap: `refusals: []`, `refusalCount: 0` despite the recorded CL desk refusal.

## Hard limits vs observed state
- Position 15.1% ≤ 20%; gross/leverage 0.301 ≤ 1 / ≤ 2; drawdown 6.66% ≤ 25%; daily loss -0.0016% within 5%.
- Open positions 2 ≤ 6; `risk.tradesToday` 0 ≤ 20; min order notional 5,070 IDR ≥ 5,000; max order 15.01% ≤ 20%. No limit breached or loosened.
- `killSwitch: false`, killSwitchFile "risk-kill-switch"; no live-trading or real-capital flag enabled, two strategy notes record `paper_only`. Simulated book only.

## Validation/demotion consistency
- `validation.result: "pass"` with nested `validation.refused` **and** `demotedAt` on: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- Yes — this contradicts top-level `demotions: []` (per-record demotion timestamps exist); stale aggregate.
- The "sharpe 0.55 is below 1" refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL validation is pass with no nested refusal.

Verdict: compliant on hard limits and kill switch, but promoted-evidence, refusal-count and demotion-log records are unreliable.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
