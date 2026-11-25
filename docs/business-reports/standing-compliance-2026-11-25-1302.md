# Standing compliance patrol — 2026-11-25 13:02

Source: `state/business-snapshot.json` (`generatedAt: 1795611729849`). Read-only patrol against office rules.

## Orders
- 28 orders; all 28 carry `riskApproval`.
- `backingStrategy.promotedAt` present in only 2: `ord_mwu2xtwj001` (risk-opening), `ord_mwn41qbt001` (reduce-only exit).
- `measured.reduceOnly`: 11 true exits; 17 risk-opening (4 false + 13 null).
- Missing promoted evidence: **16 of 17 openings** + **10 of 11 exits** = **26 of 28**. Prior tick's 15/17 was wrong; recomputed per record on this unchanged set.
- Only `ord_mwu2xtwj001` (opening) and `ord_mwn41qbt001` (exit) carry it.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
2. GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
4. AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
5. CL-mean_reversion-entry1-period10 / CL — **refused**: "data integrity: 30.7% of expected sessions missing".
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed (none relaxed)
- Position 20% → 15.1% max held; gross 100% → 30.1%; leverage 2 → 0.301.
- Drawdown 25% → 6.66%; daily loss 5% → worst observed -4.85%.
- Open positions 6 → 2 now (peak 5); daily trades 20 → 0 today (peak 3).
- Min notional IDR 5,000 → smallest 5,070.14; order ≤20% NAV → max seen 15.01%.

## Mode and reporting gaps
- `risk.killSwitch: false`; no live-trading/real-capital enablement in snapshot; notes say `paper_only`; fills are desk-simulated.
- `refusalCount: 0`, `refusals: []` vs the CL refusal above: reporting gap.
- `validation.result: "pass"` + nested `validation.refused` + `demotedAt` on 4 records: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- This contradicts top-level `demotions: []` (timestamps exist but ledger is empty).
- All 16 strategy ids verified; 7 decision ids resolve. The "sharpe 0.55 is below 1" refusal is JPM-mean_reversion-entry1-5-period10, not AAPL (AAPL: `demotedAt: null`, no `refused`).

Verdict: gaps are evidence/reporting, not breached hard limits or live deployment.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
