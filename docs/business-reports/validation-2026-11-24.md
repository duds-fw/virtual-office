# Independent Validation Report — 2026-11-24

**Validated by:** quality_assurance
**Candidate ID:** `GLD-momentum-lookback30-threshold0-02` (GLD 30-day momentum, threshold 0.02)
**Selection:** Today's thesis `strategy-research-2026-11-24.md`, Recommendation 1 ("Promote GLD-momentum-lookback30-threshold0-02 next"). It is one of six passing candidates out of 1,148 evaluated and the only one still at `research` status / not yet in the pipeline, so it is the candidate this validation is for. This validator neither wrote the rule nor wrote the thesis.

## Evidence checked

- `state/business-candidates.json` (generated 2026-11-24): the measured record for the exact id above — 300 bars, 2025-09-15 to 2026-11-20, provider nasdaq. Metrics were read from `metrics`, not trusted from the precomputed `checks` flags.
- `state/business-snapshot.json` (2026-11-24): confirmed there is no existing strategy entry or prior validation record for this id, so this is a fresh validation, not a duplicate. Account and risk state were reviewed for context only; they are not part of the five criteria.
- `strategy-research-2026-11-24.md`: used only to select the candidate; its quoted numbers were not used as evidence.

Each metric was compared directly against the five office promotion thresholds from the task, which match the `criteria` block in business-candidates.json (`requireOutOfSampleSharpe` = 0.5).

## Criterion-by-criterion

| Criterion | Threshold | Measured | Result |
|---|---|---|---|
| Sharpe (in-sample) | >= 1 | 1.4584304691100323 | PASS |
| Max drawdown | <= 0.25 | 0.13867715265174435 (13.9%) | PASS |
| Trades | >= 30 | 91 | PASS |
| Out-of-sample trades | >= 10 | 22 | PASS |
| Out-of-sample Sharpe | >= 0.5 | 1.247067737103563 | PASS |

Every criterion passes independently; this agrees with the candidate's own `checks` (all true, `passes: true`), but the figures above were taken from `metrics`.

## Verdict

**PASS** — all five promotion criteria are met on the measured record.

**Important limitation:** a "pass" here is necessary but not sufficient. It confirms only that the recorded metrics clear the five thresholds. The office re-measures the strategy at promotion time, and a fresh measurement can fail and refuse the promotion — as the snapshot shows for other strategies whose recorded validation passed but desk re-measurement failed. This verdict does not guarantee promotion.
