# Standing compliance patrol — 2026-11-25 22:32

Source: `state/business-snapshot.json` (generatedAt 1795559529857). Read-only check against office rules.

## Order evidence (28 orders)
- 28/28 carry `riskApproval`; all approvals record empty `warnings`.
- 2/28 approvals have `backingStrategy.promotedAt` (GLD momentum 1795154863611, IWM mean-reversion 1795066165915).
- ReduceOnly exits: 11 (`reduceOnly: true`); risk-opening: 17 (4 explicit `false`, 13 `null`).
- Risk-opening missing promoted evidence: **16/17**. ReduceOnly exits missing: 10/11 (one has promoted backing). Total missing promoted backing: 26/28.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped — no entry signal
2. GLD-momentum-lookback30-threshold0 / GLD — skipped — already at target
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped — no entry signal
4. AAPL-trend-fast10-slow20 / AAPL — skipped — already at target
5. CL-mean_reversion-entry1-period10 / CL — **refused** — data integrity: 30.9% of expected sessions missing
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped — no entry signal
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped — already at target

## Hard limits (caps unchanged; observed within cap)
- Position 20%: current max 15.5% (GLD); worst recorded `postPositionPctOfNav` 15.005%.
- Gross 100%: current 30.4%; worst recorded 74.96%.
- Leverage 2×: current 0.304×; worst recorded 0.750×.
- Drawdown 25%: current 7.19%.
- Daily loss 5%: `tradesToday` 0; worst recorded `dailyChangePct` −4.85%; no current daily-loss field.
- Open positions 6: 2 now; recorded peak 5.
- Daily trades 20: 0 now; recorded peak 3.
- Order 20% of NAV: latest 0.545%; worst recorded 15.005%; smallest notional 5,070 IDR (min 5,000).

## Mode / reporting gaps
- `risk.killSwitch: false`; no `liveTrading`/`realCapital` enable flag in snapshot; simulated 1,000,000 IDR book (`paper_only` notes).
- `refusals: []`/`refusalCount: 0` conflicts with the CL desk refusal above — reporting gap.
- `validation.refused` markers exist on four strategies while `validation.result` stays "pass"; not counted as desk refusals.

Verdict: limits and kill switch hold; promoted-evidence coverage (16 risk-opening orders) and refusalCount reporting are deficient.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
