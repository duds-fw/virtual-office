# Standing compliance patrol — 2026-11-25 11:52

Snapshot: `state/business-snapshot.json`, generatedAt 1795607529910. Read-only check against the office's own rules.

## Order evidence (all 28 orders)

- 28/28 orders carry `riskApproval`; 2/28 carry `backingStrategy.promotedAt`.
- Using `riskApproval.measured.reduceOnly`: 11 reduce-only exits, 17 risk-opening orders.
- Risk-opening: 16 of 17 lack promoted evidence; only `ord_mwu2xtwj001` carries `promotedAt`.
- Reduce-only exits: 10 of 11 lack promoted evidence; `ord_mwn41qbt001` has `promotedAt` but is an exit, not an opening.
- Total missing: 26 of 28 (16 openings + 10 exits). Prior 15-of-17 figure was miscounted.

## Desk decisions (7)

1. XOM-trend-fast10-slow30 / XOM — skipped, no entry signal.
2. GLD-momentum-lookback30-threshold0 / GLD — skipped, already at target.
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped, no entry signal.
4. AAPL-trend-fast10-slow20 / AAPL — skipped, already at target.
5. CL-mean_reversion-entry1-period10 / CL — **refused**, "data integrity: 30.7% of expected sessions missing".
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped, no entry signal.
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped, already at target.

## Hard limits vs observed state

- Position 0.2 vs max observed 0.1501 (current ~0.1507); gross/leverage 1/2 vs max 0.7496 (current 0.3014).
- Drawdown 0.25 vs account 0.0666; daily loss 0.05 vs worst daily change -0.0485.
- Open positions 6 vs max 5 (current 2); daily trades 20 vs max 3 (current 0).
- Notional min IDR 5,000 vs smallest order IDR 5,070.14; max order 0.2 of NAV vs max observed 0.1501.
- No limit is looser than observed state; all checks pass without widening any threshold.

## Safety and reporting

- `risk.killSwitch`: false. No live-trading or real-capital enablement in the snapshot; simulated book only (paper_only policy).
- `refusalCount: 0` and `refusals: []` contradict the recorded CL desk refusal — reporting gap.
- Four strategies have `validation.result: "pass"` with nested `validation.refused` and non-null `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- That stale pass/refusal pair, plus other non-null per-strategy `demotedAt` values, contradicts top-level `demotions: []`.
- The 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20 (AAPL validation pass, no refusal, `demotedAt: null`).

Verdict: hard limits and kill switch hold, but promoted-evidence gaps, the CL refusal reporting gap, and stale validation/demotion records remain open compliance defects.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
