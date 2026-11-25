# Standing compliance patrol — 2026-11-25 08:02
Source: business-snapshot.json, generatedAt 1795593729847.

## Orders (28)
- 28/28 carry `riskApproval`; 2 carry `backingStrategy.promotedAt`: ord_mwu2xtwj001 (opening), ord_mwn41qbt001 (exit).
- `riskApproval.measured.reduceOnly`: 17 risk-opening (false/null), 11 reduce-only exits (true).
- Missing promoted evidence: **16/17 risk-opening, 10/11 exits = 26/28 total**. Only the two above carry promotedAt.
- Earlier "15 of 17" was a miscount; 16 of 17 is verified over every order record.

## Desk decisions (7)
- skipped — XOM-trend-fast10-slow30: no entry signal
- skipped — GLD-momentum-lookback30-threshold0: already at target
- skipped — IWM-mean_reversion-entry1-5-period10: no entry signal
- skipped — AAPL-trend-fast10-slow20: already at target
- refused — **CL-mean_reversion-entry1-period10 (CL)**: data integrity: 30.7% of expected sessions missing
- skipped — XMRUSD-mean_reversion-entry2-period30: no entry signal
- skipped — GLD-momentum-lookback30-threshold0-02: already at target

## Hard limits vs observed
- killSwitch false (`risk-kill-switch`); tradesToday 0.
- Position 0.2 vs max observed 0.1501; gross 1 and leverage 2 vs max 0.7496.
- Drawdown 0.25 vs 0.0666; daily loss 0.05 vs net -15.10 on NAV 933,396 (~0.0016%).
- Open positions 6 vs max 5 (now 2); daily trades 20 vs 0.
- Min notional 5000 vs smallest order 5,070.14; max order 0.2 vs max observed 0.1501.
- No limit is looser than configured; all observed values are inside limits.

## Mode and reporting gaps
- No live-trading/real-capital enablement key in snapshot; notes say `paper_only`; 1,000,000 IDR simulated book, desk-sourced fills. Live trading and real capital not enabled.
- `refusalCount: 0` / `refusals: []` conflicts with the CL refused decision: refusal reporting gap.
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 — contradicts top-level `demotions: []`.
- Id check: "sharpe 0.55 is below 1" refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20 has pass, no `refused`, `demotedAt: null`.

Verdict: trading stayed inside hard limits, but promoted-evidence, refusal and demotion records are inconsistent and need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
