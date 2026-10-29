# Independent Validation — XLE-trend-fast10-slow20

- Date: 2026-10-29
- Validator: quality_assurance (independent of research author)
- Candidate source: `/home/stocks/state/business-candidates.json`
- Account / risk source: `/home/stocks/state/business-snapshot.json`
- Thesis reviewed: `/home/stocks/virtual-office/docs/business-reports/thesis-2026-10-29.md`

## Candidate under validation
XLE-trend-fast10-slow20: XLE (etfs, NASDAQ, USD) trend crossover, fast 10, slow 20, 290 bars from 2025-09-03 to 2026-10-27.

## Evidence checked
- metrics.sharpe: 1.667
- metrics.maxDrawdown: 13.94%
- metrics.trades: 58
- metrics.outOfSample.sharpe: 1.305
- metrics.outOfSample.trades: 16
- metrics.outOfSample.maxDrawdown: 6.29%
- Promotion checks in candidate: all true; passes true.

## Promotion criteria
1. Sharpe 1.667 >= 1.0 — pass
2. Max drawdown 13.94% <= 25% — pass
3. Trades 58 >= 30 — pass
4. Out-of-sample trades 16 >= 10 — pass
5. Out-of-sample Sharpe 1.305 >= 0.5 — pass

## Verdict
Pass on all five promotion criteria. Candidate evidence also includes Sortino 2.063, total return 38.33%, hit rate 67.24%, profit factor 4.8705, and out-of-sample return 7.89% with 16 trades.
