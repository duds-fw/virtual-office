# Standing compliance patrol — 2026-11-25 02:22
Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795573329860).

## Order evidence
- 28 orders; `riskApproval` on 28/28 (all filled, source `desk`).
- `backingStrategy` with `promotedAt`: 2/28 (GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10; the latter reduceOnly).
- `riskApproval.measured.reduceOnly`: 11 true (reduceOnly exits) vs 17 risk-opening (false/null).
- Risk-opening with promoted evidence: 1/17 (`ord_mwu2xtwj001`); **missing: 16 of 17 risk-opening orders**.

## Desk decisions (7)
- XOM-trend-fast10-slow30 (XOM): skipped — no entry signal.
- GLD-momentum-lookback30-threshold0 (GLD): skipped — already at target.
- IWM-mean_reversion-entry1-5-period10 (IWM): skipped — no entry signal.
- AAPL-trend-fast10-slow20 (AAPL): skipped — already at target.
- **CL-mean_reversion-entry1-period10 (CL): refused — data integrity: 30.9% of expected sessions missing** (desk CL refusal; record still `promoted`).
- XMRUSD-mean_reversion-entry2-period30 (XMRUSD): skipped — no entry signal.
- GLD-momentum-lookback30-threshold0-02 (GLD): skipped — already at target.

## Reporting gap
- `refusals: []` / `refusalCount: 0` vs recorded CL `refused` decision — refusal uncounted.

## Hard limits vs observed (none breached, none looser)
- Position 0.20 vs 0.155 (GLD); gross 1.00 vs 0.304; leverage 2 vs 0.304.
- Drawdown 0.25 vs 0.0719 account (worst strategy 0.2358 XMRUSD); daily loss 0.05 vs 0.0057 net/NAV.
- Open positions 6 vs 2 (peak 5); daily trades 20 vs `tradesToday: 0` (peak 3).
- Min notional 5,000 vs smallest 5,070.14; max order 0.20 vs 0.1501 of NAV.

## Safety state
- `risk.killSwitch: false` — off; no live-trading or real-capital enablement in snapshot, simulated desk fills, 1,000,000 IDR simulated book.

## Validation/demotion consistency
- `validation.result: "pass"` + nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- 10 strategies carry non-null `demotedAt`; top-level `demotions: []` — direct contradiction, yes.
- All 16 strategy ids verified in-file: 7 decision ids, 5 promotion ids, 8 order/backingStrategy ids resolve; no dangling references.

Verdict: kill switch off and limits respected, but promoted-evidence, demotion and refusal records are inconsistent — remediation required.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
