# Standing compliance patrol — 2026-11-25 01:12

Source: `state/business-snapshot.json` (generatedAt 1795569129842); desk simulated book.

## Orders
- 28 orders; all 28 carry `riskApproval`; 2 approvals carry `backingStrategy` with `promotedAt`.
- `riskApproval.measured.reduceOnly === true`: 11 reduce-only exits; `false`/`null`: 17 risk-opening orders.
- Risk-opening with promoted evidence: 1 (ord_mwu2xtwj001). Missing promoted evidence: **16 of 17 risk-opening orders**. The other backed order is a reduce-only exit.

## Desk decisions (7)
- skipped — XOM-trend-fast10-slow30 (XOM): no entry signal.
- skipped — GLD-momentum-lookback30-threshold0 (GLD): already at target.
- skipped — IWM-mean_reversion-entry1-5-period10 (IWM): no entry signal.
- skipped — AAPL-trend-fast10-slow20 (AAPL): already at target.
- refused — CL-mean_reversion-entry1-period10 (CL): data integrity, 30.9% of expected sessions missing.
- skipped — XMRUSD-mean_reversion-entry2-period30 (XMRUSD): no entry signal.
- skipped — GLD-momentum-lookback30-threshold0-02 (GLD): already at target.

## Hard limits vs observed state
- Unchanged limits: position 0.2, gross 1, leverage 2, drawdown 0.25, daily loss 0.05, open positions 6, daily trades 20, min notional 5000 IDR, order notional 0.2 of NAV.
- Observed: max position 0.155 NAV, gross/leverage 0.304, drawdown 0.0719, min notional 5,070 IDR, max order 0.1501 NAV, peak post-open positions 5, tradesToday 0 (peak 3), worst order dailyChangePct -0.0485: all within limits; no limit loosened.

## Safety and reporting gaps
- `risk.killSwitch: false` (disengaged); no live-trading/real-capital enablement field; all orders `source: desk` on the simulated book; notes cite `paper_only`.
- `refusalCount: 0` and `refusals: []` omit the recorded CL refusal above — reporting gap.
- `validation.result: "pass"` with nested `validation.refused` plus `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 (4 records; refusals at 2026-11-25T01:12:09Z).
- This contradicts top-level `demotions: []`; `demotedAt` is also set on XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0 and IWM-mean_reversion-entry1-5-period10.

## Id verification
- 16 strategy records; every id in decisions (7), promotions (5 distinct) and order reasons/backingStrategy resolves to a strategy record; no orphans.

Verdict: simulated book stays inside hard limits with kill switch disengaged, but promoted-evidence, refusal and demotion reporting is incomplete.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
