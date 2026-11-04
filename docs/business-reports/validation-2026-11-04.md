# Validation — 2026-11-04

Candidate validated: `XOM-trend-fast10-slow40` (XOM equities/NASDAQ, trend fast 10 / slow 40), measured 290 bars 2025-09-09 to 2026-11-02.

Evidence checked: `/home/stocks/state/business-candidates.json` (menu, metrics, checks), account/risk snapshot, thesis `/home/stocks/virtual-office/docs/business-reports/standing-thesis-2026-11-04-1005.md`.

Promotion criteria:
- Sharpe >= 1: 1.776 (check true)
- Max drawdown <= 0.25: 0.1723 (check true)
- Trades >= 30: 36 (check true)
- Out-of-sample Sharpe >= 0.5: 1.9198 (check true)
- Out-of-sample trades >= 10: 11 (check true)

Out-of-sample detail: return 12.44%, max drawdown 6.51%.

Verdict: PASS.

Notes: candidate passes all configured promotion criteria independently; promotion still requires measured clear at promotion time.
