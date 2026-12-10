# Standing thesis refresh

- Date: 2026-12-10
- Task: `task_5k5txr` (role: aie, phase: Thesis)
- Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-candidates.json`, `/home/stocks/state/business-market.json`

## Thesis stance (research/sim only)
- No new promotion. Maintain promoted set; no validated-but-unpromoted candidates. Real capital/live trading remain OFF.

## Promoted strategies (active, 4)
| Strategy | Symbol | Type | Notes |
|---|---|---|---|
| GLD 30-bar momentum | GLD (etf) | momentum | Promoted; currently open short position (1 lot, unrealised PnL 0) |
| IWM 10-bar mean reversion 1.5 sigma | IWM (etf) | mean_reversion | Promoted; last order filled (buy, target weight 1.00) |
| AAPL 10/20 trend | AAPL (equity) | trend | Promoted; no entry signal on last desk pass |
| XMRUSD mean_reversion period30 entry2 | XMRUSD (crypto) | mean_reversion | Promoted; no entry signal on last desk pass |

## Candidate landscape (40 evaluated)
- By type: mean_reversion 32, momentum 6, trend 2
- By symbol (top): AMZN 9, AAPL 4, XMRUSD 3, CL 3, EURUSD 3, IWM 2, GLD 2, MSFT 2, XLK 2, NDX 2, COMP 2, META 2, others 1
- Passing signal (sample): AAPL-trend-fast10-slow20 PASS; XMRUSD-mean_reversion-entry2-period30 PASS; IWM-mean_reversion-entry1-5-period10 PASS; GLD-momentum-lookback30-threshold0 PASS. AMZN-mean_reversion-entry1-period20 FAIL (sample).
- Observation: promoted set matches the 4 passing named candidates visible in sample; research backlog (18 strategies in registry) remains unpromoted/unvalidated.

## Book/risk context
- NAV 905,990.95 IDR; cash 1,042,013.52 IDR; gross 136,022.57 IDR (15.0%); DD 9.4% (limit 25%); trades today 3/20; kill switch off.
- Realised PnL -83,470.68 IDR; fees 10,538.37 IDR — negative realised performance warrants caution but within risk limits.

## Recommendation
- Hold thesis: keep 4 promoted strategies; do not promote new candidates without independent validation evidence (validation lane currently 0).
- Prioritise validation review for any passing non-promoted candidates (e.g., other AMZN/XMRUSD/EURUSD variants) before considering promotion; keep risk-reducing stance given DD 9.4% and negative realised PnL.
