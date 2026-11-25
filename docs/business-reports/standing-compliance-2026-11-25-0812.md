# Standing compliance patrol — 2026-11-25 08:12

Snapshot: `business-snapshot.json`, generatedAt 1795594329879. Read-only check against the office's own rules.

## Order evidence
- 28 orders; all 28 carry `riskApproval`.
- 2 approvals carry `backingStrategy` with `promotedAt`: ord_mwu2xtwj001 (risk-opening) and ord_mwn41qbt001 (reduce-only exit).
- By `riskApproval.measured.reduceOnly`: 17 risk-opening (false/null), 11 reduce-only exits (true).
- Risk-opening orders missing promoted evidence: 16 of 17 — only ord_mwu2xtwj001 carries `promotedAt`. The earlier "15 of 17" count was wrong.
- Reduce-only exits missing promoted evidence: 10 of 11 — ord_mwn41qbt001 carries it and is an exit, not an opening.
- Total missing promoted evidence: 26 of 28 (16 openings + 10 exits).

## Desk decisions (7)
- skipped XOM-trend-fast10-slow30 — no entry signal
- skipped GLD-momentum-lookback30-threshold0 — already at target
- skipped IWM-mean_reversion-entry1-5-period10 — no entry signal
- skipped AAPL-trend-fast10-slow20 — already at target
- refused CL-mean_reversion-entry1-period10 — data integrity: 30.7% of expected sessions missing
- skipped XMRUSD-mean_reversion-entry2-period30 — no entry signal
- skipped GLD-momentum-lookback30-threshold0-02 — already at target
- Reporting gap: `refusalCount: 0` / `refusals: []` vs the recorded CL refusal above.

## Hard limits vs observed state (all within)
- Position 0.20 vs peak/current ~0.1507; gross 1.00 vs peak 0.7496, now 0.3014; leverage 2.00 vs peak 0.7496, now 0.3014.
- Drawdown ceiling 0.25 vs account 0.0666; daily-loss ceiling 0.05 vs net -15.10 IDR (~0.000016 of NAV), tradesToday 0.
- Open positions max 6 vs peak 5, now 2; daily trades max 20 vs tradesToday 0 (peak recorded 3).
- Min notional 5,000 IDR vs smallest order 5,070.14 IDR; max order 0.20 of NAV vs highest observed 0.150049.
- `killSwitch: false`, killSwitchFile `risk-kill-switch`; no live-trading or real-capital enablement in the snapshot — simulated book only.

## Strategy consistency
- Four records have `validation.result: "pass"` while also carrying nested `validation.refused` and top-level `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- This contradicts top-level `demotions: []`: each has a demotion timestamp but no corresponding demotion log entry.
- The 0.55-Sharpe refusal ("sharpe 0.55 is below 1") belongs to JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20 has a passing validation and no `refused` block.
- Every strategy id cited above was checked against `strategies`; none is invented.

Verdict: gaps are record-keeping (promotion evidence, refusals, demotions), not hard-limit breaches.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
