# Standing compliance patrol — 2026-11-25 11:42

Snapshot: `state/business-snapshot.json`, generatedAt `1795606929861`.

## Promotion evidence (28 orders)
- All 28 orders carry `riskApproval`; 2 carry `backingStrategy.promotedAt`.
- `measured.reduceOnly === true`: 11 exits; the other 17 are risk-opening (`false` or `null`).
- Risk-opening orders missing promoted evidence: **16 of 17**. Only `ord_mwu2xtwj001` (risk-opening) carries `promotedAt`; the prior "15 of 17" count is wrong.
- Reduce-only exits missing promoted evidence: **10 of 11**. `ord_mwn41qbt001` is the exit carrying `promotedAt`, not a risk-opening order.
- Total missing promoted evidence: **26 of 28** (16 openings + 10 exits). Confirmed against every order record.

## Desk decisions (7)
- XOM-trend-fast10-slow30 — skipped; no entry signal.
- GLD-momentum-lookback30-threshold0 — skipped; already at target.
- IWM-mean_reversion-entry1-5-period10 — skipped; no entry signal.
- AAPL-trend-fast10-slow20 — skipped; already at target.
- CL-mean_reversion-entry1-period10 — **refused**; data integrity: 30.7% of expected sessions missing (CL refusal by name).
- XMRUSD-mean_reversion-entry2-period30 — skipped; no entry signal.
- GLD-momentum-lookback30-threshold0-02 — skipped; already at target.

## Limits, switch, book
- maxPositionPct 0.2 vs 0.1507 largest; maxGrossExposurePct 1 vs 0.3014 gross/NAV; maxLeverage 2 vs 0.3014 — within; no limit is looser than configured.
- maxDrawdownPct 0.25 vs 0.0666 observed; maxDailyLossPct 0.05 vs -0.0016% net today; maxOpenPositions 6 vs 2; maxDailyTrades 20 vs 0 today.
- minNotionalIdr 5000 vs 5070.14 smallest order; maxOrderNotionalPct 0.2 vs 0.1500 largest order — within.
- `risk.killSwitch: false`; no live-trading or real-capital flag enabled in the snapshot; strategy notes say paper_only; book is simulated.
- Reporting gap: `refusalCount: 0` and `refusals: []` vs the recorded CL desk refusal above.

## Validation contradictions
- `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 (4 records). This contradicts top-level `demotions: []`.
- The 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20 passes with no nested `refused` and `demotedAt: null`.

Verdict: simulated book stays inside every hard limit and the switch is off, but promoted-evidence, refusal-reporting and validation/demotion records are materially inconsistent.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
