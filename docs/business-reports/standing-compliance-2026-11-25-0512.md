# Standing compliance patrol — 2026-11-25 05:12

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795583529853. Read-only file inspection.

## Order evidence (all 28 records checked)
- Orders with `riskApproval`: 28/28. Approval carrying `backingStrategy.promotedAt`: 2/28.
- Risk-opening (`measured.reduceOnly` false/null): 17. Only `ord_mwu2xtwj001` carries promotedAt (1795154863611).
- Risk-opening missing promoted evidence: **16 of 17**. The prior 15/17 tick was a miscount.
- Reduce-only exits (`reduceOnly: true`): 11. `ord_mwn41qbt001` carries promotedAt (1795066165915) but is a reduce-only exit, not a risk-opening order.
- Total lacking promotedAt: **26 of 28 = 16 openings + 10 exits**. Breakdown confirmed against every order record.

## Desk decisions (7)
- XOM-trend-fast10-slow30 (XOM): skipped — no entry signal
- GLD-momentum-lookback30-threshold0 (GLD): skipped — already at target
- IWM-mean_reversion-entry1-5-period10 (IWM): skipped — no entry signal
- AAPL-trend-fast10-slow20 (AAPL): skipped — already at target
- CL-mean_reversion-entry1-period10 (CL): **refused** — data integrity: 30.7% of expected sessions missing
- XMRUSD-mean_reversion-entry2-period30 (XMRUSD): skipped — no entry signal
- GLD-momentum-lookback30-threshold0-02 (GLD): skipped — already at target

## Hard limits vs observed state (no limit relaxed)
- Position 15.01% <= 20%; gross 30.14% <= 100%; leverage 0.3014 <= 2 (peak measured 0.7496); drawdown 6.66% <= 25%; daily loss 0.0016% <= 5% (worst order dailyChangePct -4.85%).
- Open positions 2 <= 6 (peak 5); tradesToday 0 <= 20 (peak 3); smallest notional IDR 5,070.14 >= 5,000; largest order 15.01% of NAV <= 20%.
- `risk.killSwitch: false`; no live-trading or real-capital flag enabled in the snapshot; capital IDR 1,000,000 is a simulated book; strategy notes cite `paper_only`.

## Reporting gaps
- `refusalCount: 0` and `refusals: []` despite the recorded CL refusal (30.7% of expected sessions missing): reporting gap.
- `validation.result: "pass"` while also carrying nested `validation.refused` (2026-11-25T05:12:09Z) and `demotedAt`: XLE-trend-fast10-slow20 (-0.97 OOS Sharpe), XOM-trend-fast15-slow20 (-0.24), XOM-trend-fast10-slow40 (0.40 and 24 trades), JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55).
- All four carry `demotedAt`; 10 strategy records carry `demotedAt` in total — contradicts top-level `demotions: []`.
- Strategy ids verified verbatim in `strategies[]` (16): XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.

Verdict: SIMULATED BOOK WITHIN HARD LIMITS, BUT EVIDENCE/REFUSAL/DEMOTION REPORTING GAPS — 16 of 17 risk-opening orders lack promotedAt.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
