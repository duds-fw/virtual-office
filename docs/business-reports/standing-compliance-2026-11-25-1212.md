# Standing compliance patrol — 2026-11-25 12:12

Source: `state/business-snapshot.json`, generatedAt 1795608729941. This is a read-only check of the office's own rules.

## Order evidence (all 28 records)
- `riskApproval` present on 28/28 orders.
- `backingStrategy.promotedAt` on 2/28: ord_mwu2xtwj001 (opening), ord_mwn41qbt001 (exit).
- By `riskApproval.measured.reduceOnly`: 17 risk-opening orders (false or null), 11 reduce-only exits (true).
- Risk-opening missing promoted evidence: **16 of 17**; only ord_mwu2xtwj001 has it. Prior 15-of-17 was wrong.
- Reduce-only exits missing promoted evidence: **10 of 11** (ord_mwn41qbt001 has promotedAt but is an exit).
- Total missing promoted evidence: **26 of 28** (16 openings + 10 exits), confirmed against the order set.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 — skipped: no entry signal
2. GLD-momentum-lookback30-threshold0 — skipped: already at target
3. IWM-mean_reversion-entry1-5-period10 — skipped: no entry signal
4. AAPL-trend-fast10-slow20 — skipped: already at target
5. CL-mean_reversion-entry1-period10 — **refused**: data integrity: 30.7% of expected sessions missing
6. XMRUSD-mean_reversion-entry2-period30 — skipped: no entry signal
7. GLD-momentum-lookback30-threshold0-02 — skipped: already at target

## Hard limits vs observed state
- Position 15.1% of NAV vs 20% cap; gross and leverage 30.1% vs 100%/200% caps.
- Drawdown 6.66% vs 25% cap; daily loss ~0.002% of NAV vs 5% cap; tradesToday 0 vs 20.
- Open positions 2 vs 6 cap. Smallest order notional IDR 5,070 vs 5,000 floor; largest order 15.0% of NAV vs 20% cap.
- Historical worst postGross/postLeverage 0.75 and postOpenPositions 5, still inside 1.0/2.0/6. No limit is breached or proposed looser.

## Mode and reporting
- `risk.killSwitch` is false; no live-trading or real-capital enablement is present; records are paper-only/simulated.
- `refusalCount: 0` and `refusals: []` conflict with the recorded CL refusal above — a reporting gap.
- Four strategies have `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. With 10 `demotedAt` records, `demotions: []` contradicts them.
- ID check: the "sharpe 0.55 is below 1" refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20 (pass, no refusal).

Verdict: limits hold and the book is simulated, but promoted-evidence, refusal, and demotion logs are incomplete.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
