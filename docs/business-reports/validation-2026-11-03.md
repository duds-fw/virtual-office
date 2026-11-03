# Independent validation — XOM-trend-fast15-slow20 — 2026-11-03

Candidate: XOM-trend-fast15-slow20..Rule in the office thesis is a trend-following crossover on XOM using a 15-period fast and 20-period slow trend leg. Measured on 290 daily bars from 2025-09-08 through 2026-10-30.

Candidate evidence checked: in-sample Sharpe 2.284, Sortino 2.842, total return 68.7%, maximum drawdown 13.4%, 64 trades, hit rate 79.7%, profit factor 65.9, turnover 23.8%. Out of sample: Sharpe 2.450, total return 16.6%, maximum drawdown 5.8%, 20 trades. Measured fields match the thesis evidence line for the same id.

Criterion checks against the office promotion gate:
- Minimum Sharpe 1.0: pass at 2.284.
- Maximum drawdown 0.25: pass at 0.1345.
- Minimum trades 30: pass at 64.
- Minimum out-of-sample trades 10: pass at 20.
- Required out-of-sample Sharpe 0.5: pass at 2.450.

Verdict: pass. This is necessary, not sufficient; the office re-measures the same rule at promotion and refuses anything that does not clear the criteria.

Main risk: the rule is measured over 20 out-of-sample trades, so the out-of-sample Sharpe remains imprecise. Energy cyclicality, whipsaw around the narrow 15/20 windows, and a high profit factor driven by few outsized moves could invalidate the rule outside the measured period.

Source: business-candidates.json, business-snapshot.json, thesis-2026-11-03.md.
