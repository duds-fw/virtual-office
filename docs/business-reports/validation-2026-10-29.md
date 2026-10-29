# Independent Validation — XOM-trend-fast10-slow30

- Date: 2026-10-29
- Validator: quality_assurance (independent of research author)
- Candidate source: `/home/stocks/state/business-candidates.json`
- Account / risk source: `/home/stocks/state/business-snapshot.json`
- Thesis reviewed: `/home/stocks/virtual-office/docs/business-reports/thesis-2026-10-29.md`

## Candidate under validation
XOM-trend-fast10-slow30: XOM (equities, NASDAQ, USD) trend crossover, fast 10, slow 30, 290 bars from 2025-09-04 to 2026-10-28. This is the id the thesis begins with.

## Evidence checked
- bars: 290 (2025-09-04 to 2026-10-28)
- metrics.sharpe: 1.6001 (threshold 1.0) -> pass
- metrics.maxDrawdown: 22.66% (limit 25%) -> pass, headroom 2.34 pp
- metrics.trades: 33 (minimum 30) -> pass
- metrics.outOfSample.sharpe: 2.4090 (threshold 0.5) -> pass
- metrics.outOfSample.trades: 11 (minimum 10) -> pass
- All five promotion checks in the candidate record: true; candidate passes: true

Supporting metrics: Sortino 1.9682, total return 43.58%, hit rate 48.48%, profit factor 5.0833, turnover 10.56%; out-of-sample return 16.82%, max drawdown 6.51%, 11 trades.

## Promotion criteria
1. Sharpe 1.6001 >= 1.0 — pass
2. Max drawdown 22.66% <= 25% — pass
3. Trades 33 >= 30 — pass
4. Out-of-sample trades 11 >= 10 — pass
5. Out-of-sample Sharpe 2.4090 >= 0.5 — pass

## Account / risk context
The strategy is already promoted and currently drives the XOM position (174,146.62 IDR, 15.1% of NAV, unrealised +2,018.73). Passing this validation does not by itself promote anything new: the registry measures the rule again at promotion time and the desk trades only approved promoted strategies.

## Verdict
Pass on all five promotion criteria. Reservation: only 11 out-of-sample trades (at the floor) and a ~14-month sample, so the headroom over the drawdown limit is thin (2.34 pp) — retire on degradation rather than re-parameterise.