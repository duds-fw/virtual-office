# Validation Deliverable: JPM-mean_reversion-entry1-5-period10

**Date:** 2026-11-12  
**Validated by:** quality_assurance  
**Candidate:** JPM-mean_reversion-entry1-5-period10

## Promotion Criteria (from business-candidates.json)

| Criterion | Threshold | Measured | Result |
|---|---|---|---|
| Min Sharpe | >= 1 | 1.007362368108586 | PASS |
| Max Drawdown | <= 25% | 5.21% (0.05214395738338747) | PASS |
| Min Trades | >= 30 | 64 | PASS |
| Min Out-of-Sample Trades | >= 10 | 14 | PASS |
| Out-of-Sample Sharpe | >= 0.5 | 1.6228438896752677 | PASS |

## Evidence

All metrics sourced from the candidate record in `business-candidates.json` (2026-11-12 snapshot).

- **In-sample Sharpe:** 1.007 (above floor of 1)
- **Out-of-sample Sharpe:** 1.623 (above floor of 0.5)
- **In-sample trades:** 64 (above floor of 30)
- **Out-of-sample trades:** 14 (above floor of 10)
- **Max drawdown:** 5.21% (below ceiling of 25%)

## Verdict

All five promotion criteria are cleared. The candidate **passes** validation.

---

*This validation deliverable was generated on 2026-11-12 as part of task task_ip5mwg (Independent validation of candidate strategies), owned by the qa role.*