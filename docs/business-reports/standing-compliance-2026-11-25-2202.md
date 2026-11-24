# Standing compliance patrol — 2026-11-25 22:02

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795557729803). Snapshot-only review.

## Order evidence (28 orders)
- 28/28 orders carry `riskApproval`; all `filled`, source `desk`.
- 11 are reduceOnly exits; 17 are risk-opening orders (`reduceOnly` null/false).
- Only 2 approvals carry `backingStrategy` with `promotedAt`: `ord_mwu2xtwj001` (GLD-momentum-lookback30-threshold0, 1795154863611) and `ord_mwn41qbt001` (IWM-mean_reversion-entry1-5-period10, 1795066165915).
- MATERIAL FINDING (re-verified against the current file; same gap as last tick): 26/28 orders lack promoted-strategy evidence in `riskApproval` — 10/11 reduceOnly exits and 16/17 risk-opening orders. The 16 risk-opening orders are the exposure-relevant gap.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped — no entry signal.
2. GLD-momentum-lookback30-threshold0 / GLD — skipped — already at target.
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped — no entry signal.
4. AAPL-trend-fast10-slow20 / AAPL — skipped — already at target.
5. CL-mean_reversion-entry1-period10 / CL — **refused** — data integrity: 30.9% of expected sessions missing.
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped — no entry signal.
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped — already at target.

## Hard limits vs observed state
- Position ≤20%: max observed postPositionPctOfNav 15.01% — within.
- Gross ≤100%: max observed 74.96% — within.
- Leverage ≤2×: max observed 0.7496× — within.
- Drawdown ≤25%: account 7.19%; worst strategy maxDrawdown 22.66% — within.
- Daily loss ≤5%: account net −5267.03 on NAV 928144.25 (−0.57%); worst recorded order dailyChangePct −4.85% — within.
- Open positions ≤6: max observed 5; current 2 — within.
- Daily trades ≤20: max observed 3; current 0 — within.
- Order ≤20% NAV: max observed 15.01% — within.
- No limit recorded as loosened or breached.

## Safety and reporting
- `risk.killSwitch: false`; no live-trading or real-capital flag in snapshot; strategy notes record `paper_only`; simulated book only.
- `refusalCount: 0` and `refusals: []`, yet `decisions` records the CL refusal — reporting gap: the desk refusal is not tallied.
- No validation refusals asserted beyond snapshot fields.

Verdict: simulated book stays inside every hard limit, but promoted-evidence and refusal-count reporting gaps remain open.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
