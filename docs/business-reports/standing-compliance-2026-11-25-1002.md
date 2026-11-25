# Standing compliance patrol — 2026-11-25 10:02

Source: `state/business-snapshot.json`, generatedAt 1795600929858. Read-only patrol.

## Promotion evidence (all 28 orders)
- 28/28 orders carry `riskApproval`; 2/28 carry `backingStrategy.promotedAt`.
- By `riskApproval.measured.reduceOnly`: 11 reduce-only exits, 17 risk-opening orders (`reduceOnly` false or null).
- Risk-opening orders missing promoted evidence: **16 of 17**; only `ord_mwu2xtwj001` (GLD sell, reduceOnly false) carries `promotedAt` 1795154863611.
- Reduce-only exits missing promoted evidence: **10 of 11**; `ord_mwn41qbt001` (IWM sell, reduceOnly true) carries `promotedAt` but is an exit, not an opening.
- Total missing: **26 of 28** (16 openings + 10 exits). Prior tick's "15 of 17" miscount corrected by including null-`reduceOnly` openings and excluding the IWM exit.

## Seven desk decisions
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- CL-mean_reversion-entry1-period10 / CL — **refused**: data integrity, 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.
- All seven decision strategy ids resolve to records in `strategies`.

## Hard limits vs observed state (no limit loosened)
- Position 0.15 vs 0.20 max; gross 0.75 peak vs 1.00; leverage 0.75 peak vs 2.00 (current 0.301).
- Drawdown 6.66% vs 25% cap; worst observed daily change -4.85% vs 5% daily-loss cap; `tradesToday: 0` vs 20.
- Open positions 5 peak (2 current) vs 6; minimum order notional 5,070 IDR vs 5,000 floor; largest order 15.0% NAV vs 20% cap.
- `risk.killSwitch: false`; no live-trading or real-capital enablement in the snapshot; strategy notes specify `paper_only`, simulated IDR book.

## Reporting gaps
- `refusalCount: 0` and `refusals: []` conflict with the recorded CL refusal above: refusal reporting gap.
- Four strategies have `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt`: XLE-trend-fast10-slow20 (-0.97 OOS), XOM-trend-fast15-slow20 (-0.24 OOS), XOM-trend-fast10-slow40 (0.40 OOS, 24 trades), JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55).
- Those `demotedAt` values contradict top-level `demotions: []`; stale "pass" results also contradict their nested refusals.
- The 0.55-Sharpe refusal belongs to **JPM-mean_reversion-entry1-5-period10**, not AAPL; AAPL-trend-fast10-slow20 has no nested refusal and `demotedAt: null`.

Verdict: hard limits and kill switch hold, but promotion evidence, demotion ledger and refusal counters are incomplete and need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
