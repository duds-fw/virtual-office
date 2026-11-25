# Standing compliance patrol — 2026-11-25 10:32
Snapshot `generatedAt: 1795602729887`; source `/home/stocks/state/business-snapshot.json`.

## Orders (28)
All 28 have `riskApproval`; 2 have `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (reduceOnly false, opening) and `ord_mwn41qbt001` (reduceOnly true, exit).
By `riskApproval.measured.reduceOnly`: 17 risk-opening (false/null), 11 reduce-only exits (true).
Missing promoted evidence: 16/17 openings + 10/11 exits = 26/28. Only `ord_mwu2xtwj001` is a promoted opening; `ord_mwn41qbt001` is an exit — the earlier 15/17 count was wrong.

## Desk decisions (7)
Skipped (6): XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30 (no entry signal); GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02 (already at target).
Refused (1): CL-mean_reversion-entry1-period10 — data integrity: 30.7% of expected sessions missing.

## Hard limits vs observed
Limits unchanged (none loosened): position 20%, gross 100%, leverage 2, drawdown 25%, daily loss 5%, 6 open positions, 20 daily trades, min notional 5,000 IDR, max order 20% of NAV.
Observed: largest position 15.07% NAV, gross 30.14% (281,307/933,396), leverage 0.3014, drawdown 6.66%, net −15.10 IDR (~0.0016% NAV)/0 trades today, 2 positions, min order 5,383.52 IDR, max order 15.01% NAV, peak postGross/lev 0.7496, postPositions 5 — all within limits.

## Controls
`risk.killSwitch: false` (off; file `risk-kill-switch`). No live-trading or real-capital flag in snapshot; orders `source: "desk"`, notes cite `paper_only` — simulated book.
Reporting gap: `refusalCount: 0` / `refusals: []` but the CL data-integrity refusal above is recorded. It is undercounted.

## Strategy records
`validation.result: "pass"` + nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. Yes — contradicts top-level `demotions: []`.
The 0.55-Sharpe refusal (`"sharpe 0.55 is below 1"`) belongs to JPM-mean_reversion-entry1-5-period10, not AAPL.
All 16 ids verified: XLE-{trend-fast10-slow20,trend-fast10-slow30}; XOM-{trend-fast10-slow30,trend-fast15-slow20,trend-fast10-slow40,trend-fast30-slow40}; GLD-{momentum-lookback30-threshold0,momentum-lookback30-threshold0-02}; NVDA-mean_reversion-entry1-period20; JPM-{mean_reversion-entry1-period30,mean_reversion-entry1-5-period10}; IWM-mean_reversion-entry1-5-period10; AAPL-trend-fast10-slow20; CL-{mean_reversion-entry1-period10,mean_reversion-entry1-5-period10}; XMRUSD-mean_reversion-entry2-period30.

Verdict: no limit breached or loosened and controls are off, but promoted-evidence gaps (26/28), the uncounted CL refusal, and stale `demotions: []` require repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
