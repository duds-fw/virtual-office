# Standing thesis refresh — 2026-12-10 12:00

## Strategy registry (from digest)
- Promoted (4): GLD-momentum-lookback30-threshold0 (GLD, sharpe 1.17); IWM-mean_reversion-entry1-5-period10 (IWM, sharpe 1.50); AAPL-trend-fast10-slow20 (AAPL, sharpe 1.04); XMRUSD-mean_reversion-entry2-period30 (XMRUSD, sharpe 1.09).
- Validated: 0 | Research: 18 | Retired: 0.
- Promoted today (held-out): GLD momentum sharpe 0.62 (31 trades); IWM mean-reversion sharpe 0.74 (21 trades); AAPL trend sharpe 1.29 (14 trades); XMRUSD mean-reversion sharpe 1.18 (31 trades).

## Demotions / watch
- XMRUSD-mean_reversion-entry2-period30 demoted on desk remeasurement (fresh sharpe 0.93 < 1.0 promotion bar). Still listed as live in digest but demotion flagged — monitor next desk run; do not open new risk until standing confirmed.
- GLD-momentum-lookback30-threshold0-02 refused promotion (OOS sharpe 0.36 < 0.5).

## Thesis note
- Edge remains concentrated in 4 promoted rules across ETFs/equities/crypto. No new validation this tick. Research pool (18) unchanged; no candidate promoted without independent validation.
- Book is net short GLD exposure only (15% NAV); cash-heavy (85% NAV) — conservative posture consistent with drawdown 9.4% and recent realised loss (-83,471 IDR).

## Action
No thesis change. Keep promoted set under watch; respect demotion signal on XMRUSD remeasurement. Next step: QA/desk to confirm XMRUSD standing after remeasurement.

Source: `/home/stocks/state/business-candidates.json`, `node business-report.js digest` (2026-12-10).
