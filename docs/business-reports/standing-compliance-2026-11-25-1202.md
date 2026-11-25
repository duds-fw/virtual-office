# Standing Compliance Patrol — 2026-11-25 12:02

Snapshot `business-snapshot.json`, generatedAt 1795608129890. Patrol vs office rules.

## Promoted-evidence audit (28 orders)
- 28/28 orders carry `riskApproval`; only 2/28 carry `backingStrategy.promotedAt`.
- `measured.reduceOnly: true` = 11 reduce-only exits; `false`/`null` = 17 risk-opening orders.
- Risk-opening missing promotedAt: **16 of 17**. Only `ord_mwu2xtwj001` has it (1795154863611).
- `ord_mwn41qbt001` also has promotedAt (1795066165915) but is a **reduce-only exit**, not an opening.
- Exits missing promotedAt: 10 of 11. Total **26 of 28** = 16 openings + 10 exits.
- Prior tick's "15 of 17" is wrong; recounted across all 28 records.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 (XOM) — skipped — no entry signal
2. GLD-momentum-lookback30-threshold0 (GLD) — skipped — already at target
3. IWM-mean_reversion-entry1-5-period10 (IWM) — skipped — no entry signal
4. AAPL-trend-fast10-slow20 (AAPL) — skipped — already at target
5. CL-mean_reversion-entry1-period10 (CL) — **refused** — data integrity: 30.7% of expected sessions missing
6. XMRUSD-mean_reversion-entry2-period30 (XMRUSD) — skipped — no entry signal
7. GLD-momentum-lookback30-threshold0-02 (GLD) — skipped — already at target

## Hard limits vs observed state (none loosened)
- Position 15.02% ≤ 20%; gross/leverage current 30.14% ≤ 100%/200%, peak post 74.96% within both.
- Drawdown 6.66% ≤ 25%; daily loss ≈0.0016% ≤ 5%; open positions 2 ≤ 6 (peak post 5); tradesToday 0 ≤ 20 (peak 3).
- Min notional 5,070 IDR ≥ 5,000; max order 15.02% ≤ 20%. All observed values inside limits.
- Kill switch `false`; no live-trading or real-capital enablement key in snapshot — simulated paper book only.

## Reporting gaps and contradictions
- `refusalCount: 0` / `refusals: []` vs one recorded desk refusal (CL) — refusal undercounted.
- `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt` on four strategies:
  XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- Those demotions contradict top-level `demotions: []` (empty).
- All 7 decision strategyIds resolve to records. "sharpe 0.55 is below 1" belongs to JPM-mean_reversion-entry1-5-period10, not AAPL.

Verdict: limits and kill switch compliant; promoted evidence, refusal count, and demotion reporting are incomplete — escalate.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
