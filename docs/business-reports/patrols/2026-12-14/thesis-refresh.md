# Standing thesis refresh — 2026-12-14

Owner: AIE (patrol) · Evidence: `node business-report.js digest`, `node strategy.js list` (registry snapshot), `/home/stocks/state/business-snapshot.json`.

## Registry state
- Promoted: 8 (GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02, MXNUSD-momentum-lookback30-threshold0, CAT-momentum-lookback40-threshold0, EEM-mean_reversion-entry1-period10)
- Validated: 0 · Research: 17 · Retired: 0.

## Live thesis health (promoted, by sharpe on record)
- CAT momentum lookback40 threshold0 (CAT) sharpe 1.51 — strongest; in line.
- IWM 10-bar mean reversion (1.5σ) (IWM) sharpe 1.45.
- AAPL 10/20 trend (AAPL) sharpe 1.03 (no entry signal today).
- GLD 30-bar momentum (GLD) sharpe 1.25; GLD 30-day momentum (+2%) sharpe 1.21 (duplicate GLD momentum exposure — note concentration).
- MXNUSD momentum 30 (MXNUSD) sharpe 1.19.
- EEM 10-bar mean reversion (1 sigma) (EEM) sharpe 1.14.
- XMRUSD mean_reversion period30 entry2 (XMRUSD) sharpe 1.09.

## Signals / flags
- Two promoted entries flagged demoted on remeasurement in digest: XMRUSD-mean_reversion-entry2-period30 (sharpe 0.93 < 1) and GLD-momentum-lookback30-threshold0-02 (OOS sharpe 0.36 < 0.5). Registry still shows them promoted — confirmation/escalation with data-integrity & risk.
- GLD carries two promoted momentum strategies (same direction bias) = concentration/duplicate-signal risk; no new position opened today (already at target).
- No new candidate promoted beyond what registry shows; 17 remain in research.

Verdict: No thesis upgrade. Two demotion flags require registry reconciliation before treating those as live.
