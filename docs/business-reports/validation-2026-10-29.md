# Independent Validation — XOM-trend-fast10-slow30

- Date: 2026-10-29
- Validator: quality_assurance (independent of research author)
- Candidate source: `/home/stocks/state/business-candidates.json`
- Account / risk source: `/home/stocks/state/business-snapshot.json`
- Thesis reviewed: `/home/stocks/virtual-office/docs/business-reports/thesis-2026-10-29.md`

## Candidate under validation
XOM-trend-fast10-slow30: XOM (equities, Nasdaq, USD) trend crossover, fast 10, slow 30, 290 bars 2025-09-04 to 2026-10-28. Matches the id on line 1 of the thesis.

## Measured metrics
- Sharpe 1.6001 (minimum 1.0) -> pass
- Max drawdown 22.66% (limit 25%) -> pass, 2.34 pp headroom
- Trades 33 (minimum 30) -> pass
- Out-of-sample Sharpe 2.4090 (minimum 0.5) -> pass
- Out-of-sample trades 11 (minimum 10) -> pass
- Candidate record checks all true; candidate passes: true
Supporting: Sortino 1.9682, total return 43.58%, hit rate 48.48%, profit factor 5.0833, turnover 10.56%; out-of-sample return 16.82%, max drawdown 6.51%, 11 trades.

## Promotion criteria
1. Sharpe >= 1.0: 1.6001 pass
2. Max drawdown <= 25%: 22.66% pass
3. Trades >= 30: 33 pass
4. Out-of-sample trades >= 10: 11 pass
5. Out-of-sample Sharpe >= 0.5: 2.4090 pass

## Account / risk context
XOM position value 162,389 IDR, about 15.0% of NAV 1,082,557 (limit 20%); unrealised -18,838 IDR. Passing validation does not auto-promote; the registry re-measures at promotion time and the desk trades only promoted strategies.

## Verdict
Pass on all five promotion criteria. Caveat: only 11 out-of-sample trades (at the floor) and thin 2.34 pp drawdown headroom over a ~14-month sample; retire on degradation rather than re-parameterise.