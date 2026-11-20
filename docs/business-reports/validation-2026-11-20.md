# Independent validation — CL-mean_reversion-entry1-5-period10

Date: 2026-11-20 · Validator: Quality Assurance (independent delegate) · Source thesis: `thesis-2026-11-20.md`

## Candidate under test

`CL-mean_reversion-entry1-5-period10` — CL (WTI crude oil futures), market `futures`, provider `alphavantage`, currency USD. Mean-reversion rule, params `period: 10`, `entry: 1.5`. The id matches the first line of the thesis and is present in `state/business-candidates.json` (line 288), so it is a known candidate. QA did not author this rule and did not write the thesis.

## Evidence checked

All measured figures below are taken from the authoritative shortlist record in `state/business-candidates.json`, not from the thesis prose. The thesis's own numbers are slightly stale relative to that record (thesis: 111 bars to 2026-11-18, Sharpe 2.4040; shortlist: 112 bars to 2026-11-19, Sharpe 2.3930). This discrepancy does not change any pass/fail outcome. The shortlist `checks` object and `passes: false` were used only as a cross-check, not as the basis of the verdict.

Measured in-sample: Sharpe 2.392972885878568, max drawdown 0.01854013640595863, trades 22.
Measured out-of-sample: Sharpe 2.8085792250051433, trades 6.

## Criterion-by-criterion result

| # | Promotion criterion (from `business-candidates.json`) | Threshold | Measured | Comparison | Result |
|---|---|---|---|---|---|
| 1 | `minSharpe` | ≥ 1 | 2.392972885878568 | +1.393 above | PASS |
| 2 | `maxDrawdown` | ≤ 0.25 | 0.01854013640595863 | 0.0185 vs 0.25, well under | PASS |
| 3 | `minTrades` | ≥ 30 | 22 | 8 trades short | **FAIL** |
| 4 | `minOutOfSampleTrades` | ≥ 10 | 6 | 4 trades short | **FAIL** |
| 5 | `requireOutOfSampleSharpe` | ≥ 0.5 | 2.8085792250051433 | +2.309 above | PASS |

Three criteria pass; two fail — both on trade count.

## Verdict

**FAIL — do not promote.** The candidate misses two of the five promotion floors: it generates 22 trades against a required 30, and 6 out-of-sample trades against a required 10. The strong Sharpe and drawdown figures do not compensate, because on this short, non-contiguous 112-bar sample (the CL series is repeatedly flagged for ~31% missing sessions) those ratios are estimated from very few observations and are not independently trustworthy. The thesis reaches the same honest conclusion. This is a rejection of the evidence for promotion, not a claim that the rule is unsound; it may be correct but unprovable at this bar count.
