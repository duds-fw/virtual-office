# Independent Validation — 2026-11-19

Independent re-measurement of the strategy shortlist against the five promotion
criteria. Simulated trading only; no live broker, no real capital. Every figure
is quoted from the files in §2 — none is estimated or carried over from memory.

## 1. Scope and method

- Criteria (from `state/business-candidates.json` `criteria`, unchanged):
  in-sample Sharpe ≥ 1.0 · max drawdown ≤ 25% · trades ≥ 30 · out-of-sample
  trades ≥ 10 · out-of-sample Sharpe ≥ 0.5.
- Candidates evaluated today: **1,107 configurations, menu size 41, 40 candidate
  records** (`business-candidates.json`, `date` 2026-11-19).
- Two candidates clear all five criteria; both are already promoted. The
  remaining 38 fail at least one criterion. This pass re-validates the two
  promoted strategies, issues a fail verdict on the strongest unvalidated
  candidate with a strategy record, and names what cannot be validated.

## 2. Evidence checked

1. `/home/stocks/state/business-candidates.json` — measured metrics per candidate.
2. `/home/stocks/state/strategies.json` — registry status (2 promoted, 11 research).
3. `/home/stocks/virtual-office/docs/business-reports/exchange/strategies/` — 10 strategy records.
4. `/home/stocks/virtual-office/docs/business-reports/exchange/verdicts/` — 8 verdicts before this pass.

## 3. The two promoted strategies — re-validated

| Criterion | IWM-mean_reversion-entry1-5-period10 | AAPL-trend-fast10-slow20 |
|---|---|---|
| In-sample Sharpe ≥ 1.0 | 1.6272 ✓ | 1.1509 ✓ |
| Max drawdown ≤ 25% | 0.0437 ✓ | 0.1237 ✓ |
| Trades ≥ 30 | 67 ✓ | 40 ✓ |
| OOS trades ≥ 10 | 20 ✓ | 11 ✓ |
| OOS Sharpe ≥ 0.5 | 1.2032 ✓ | 1.6435 ✓ |
| **Verdict** | **pass** | **pass** |

Both measured on 297 bars, 2025-09-15 → 2026-11-17. Verdict files refreshed to
point at this report: `exchange/verdicts/IWM-mean_reversion-entry1-5-period10.json`,
`exchange/verdicts/AAPL-trend-fast10-slow20.json`. Caveats unchanged: IWM runs
~110% turnover with a 20-trade OOS sample; AAPL's in-sample Sharpe (1.15) sits
close to the 1.0 floor — a re-measurement that drops below it would block
re-promotion at the next desk run.

## 4. Fail verdict issued

**CL-mean_reversion-entry1-period10** (futures, CL, mean reversion period 10,
entry 1; strategy record exists, status `research`): in-sample Sharpe **0.9922,
below the 1.0 floor** — the only criterion missed (drawdown 0.0917 ✓, 45 trades ✓,
OOS Sharpe 2.8207 ✓, OOS trades 11 ✓). Verdict written to
`exchange/verdicts/CL-mean_reversion-entry1-period10.json` with `result: "fail"`.
The miss is marginal (0.008 below the floor) and every other criterion clears
comfortably; if a fresh measurement lifts Sharpe above 1.0 it becomes
promotable on the next pass. Nothing is promoted by this report.

## 5. Cannot be validated

- **GLD-momentum-lookback30-threshold0** and **XLE-trend-fast10-slow30** have
  strategy records but **no measured candidate entry in today's shortlist**, so
  there is nothing to validate against — no verdict issued, promotion stays
  blocked on measurement, not on judgment.
- The other 38 candidates fail at least one criterion and have no strategy
  record; they are not validated and cannot be promoted.

## 6. Verdict

**PASS for the two promoted strategies; FAIL recorded for
CL-mean_reversion-entry1-period10; two strategies unvalidatable for want of a
fresh measurement.** No strategy was promoted, demoted or retired by this
pass. Registered strategy count after import: 2 promoted, 11 research,
0 validated-by-today beyond the two above.
