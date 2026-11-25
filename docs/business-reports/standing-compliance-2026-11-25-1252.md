# Standing compliance patrol — 2026-11-25 12:52

Snapshot: `state/business-snapshot.json`, generatedAt 1795611129857. Book is simulated/paper only.

## Order evidence (28 orders)
- 28/28 orders carry `riskApproval`; 2 approvals carry `backingStrategy` with `promotedAt`: `ord_mwu2xtwj001` and `ord_mwn41qbt001`.
- `riskApproval.measured.reduceOnly` marks 11 exits (`true`) and 17 risk-opening orders (`false` or `null`).
- Risk-opening orders missing promoted evidence: **16 of 17** (all but `ord_mwu2xtwj001`).
- Reduce-only exits missing promoted evidence: **10 of 11** (all but `ord_mwn41qbt001`, an exit that does carry `promotedAt`).
- Total missing: **26 of 28** (16 openings + 10 exits). The prior "15 of 17" count was wrong; recomputed from every order.

## Desk decisions (7, id verified against `strategies[]`)
1. `XOM-trend-fast10-slow30` — skipped: no entry signal.
2. `GLD-momentum-lookback30-threshold0` — skipped: already at target.
3. `IWM-mean_reversion-entry1-5-period10` — skipped: no entry signal.
4. `AAPL-trend-fast10-slow20` — skipped: already at target.
5. `CL-mean_reversion-entry1-period10` — **refused**: "data integrity: 30.7% of expected sessions missing".
6. `XMRUSD-mean_reversion-entry2-period30` — skipped: no entry signal.
7. `GLD-momentum-lookback30-threshold0-02` — skipped: already at target.

Reporting gap: `refusalCount: 0` and `refusals: []` despite decision 5 being a recorded CL refusal.

## Hard limits vs observed state
- Position ≤0.20 NAV: largest observed ~0.1507 (AAPL and GLD); gross ≤1 and leverage ≤2: observed ~0.3014 each.
- Drawdown ≤0.25: observed 0.0666; daily loss ≤0.05: observed net -15.10 on NAV 933,396 (~0.000016).
- Open positions ≤6: 2; trades today ≤20: 0; min notional IDR 5,000: smallest order 5,070.14; max order notional 0.20 NAV: largest observed 0.150.
- All observed values are inside the configured hard limits; no limit is looser than configured.

## Safety and strategy records
- `risk.killSwitch` is false; no live-trading or real-capital enablement is recorded; strategy notes declare `paper_only`.
- `validation.result: "pass"` with nested `validation.refused` and non-null `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. Yes — these four per-strategy demotions contradict top-level `demotions: []`.
- The 0.55-Sharpe refusal ("sharpe 0.55 is below 1") belongs to `JPM-mean_reversion-entry1-5-period10`, not AAPL; `AAPL-trend-fast10-slow20` has `pass`, no `refused`, and `demotedAt: null`.

Verdict: non-live and within hard limits, but evidence/log integrity gaps persist (26/28 orders without promoted evidence, unlogged CL refusal, four unlogged demotions).

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
