# Standing compliance patrol — 2026-11-25 09:52
Snapshot: `business-snapshot.json`, generatedAt `1795600329878`; read-only.

## Promoted evidence (all 28 orders)
- 28/28 have `riskApproval`; 2 have `backingStrategy.promotedAt`.
- By `riskApproval.measured.reduceOnly`: 17 risk-opening (false/null), 11 reduce-only exits (true).
- Risk-opening missing promoted: 16 of 17 (prior 15 of 17 was a miscount).
- Only ord_mwu2xtwj001 (opening) has promotedAt 1795154863611.
- ord_mwn41qbt001 has promotedAt but reduceOnly=true (exit), not an opening.
- Exits missing promoted: 10 of 11.
- Total lacking promotedAt: 26 of 28 = 16 openings + 10 exits.

## Desk decisions (7)
- XOM-trend-fast10-slow30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0: skipped, already at target.
- IWM-mean_reversion-entry1-5-period10: skipped, no entry signal.
- AAPL-trend-fast10-slow20: skipped, already at target.
- CL-mean_reversion-entry1-period10: refused, data integrity: 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0-02: skipped, already at target.

## Hard limits vs observed
- Limits: pos 0.2, gross 1, leverage 2, DD 0.25, daily loss 0.05, positions 6, trades 20, min notional 5000, order 0.2 NAV.
- Observed max: pos 0.150135, gross/leverage 0.749592, DD 0.066604, net/NAV -0.0000162, positions 5 (now 2), trades 3 (now 0), min notional 5070.14, order 0.150135 NAV.
- All within limits; no limit loosened.

## Safety and ledger gaps
- risk.killSwitch=false; no live/real-capital enablement field; notes say paper_only. Kill switch off, live trading and real capital off, simulated book only.
- refusalCount: 0 / refusals: [] vs the recorded CL desk refusal: reporting gap.
- pass + nested validation.refused + demotedAt (4): XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. Top-level demotions: [] contradicts their demotedAt.
- The 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20 (pass, no nested refusal, demotedAt null). All cited ids verified against the file.

Verdict: no limit breach or live exposure; promoted-evidence and refusal/demotion ledgers inconsistent.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
