# Lifecycle & resource rules — coverage verification (2026-12-12)

Task: `task_l3e55b` "Test task lifecycle & resource rules" (Review / QA). Suites under check: `tools/agency_rules_test.js`, `tools/agency_transition_test.js`.

## Scope and method

Checked each of the 14 rules named in `docs/agency-rules-test-report-2026-12-11.md` against the current tree: located the exact `check(...)` case-name string and its line in the test files (grep, then small read windows), and the implementing function in `agency.js` by definition line. No suites were executed; pass/fail counts are left to the Orchestrator. Tree commit read: `b6e64e3` (verified `tools/agency_rules_test.js`, `tools/agency_transition_test.js`, `agency.js` are unchanged between `b6e64e3` and HEAD).

## Rule coverage

| Rule | Test case name(s) | Test file:line | Implementation (function, file:line) |
|---|---|---|---|
| dispatcher staffs a task that fills its owner exactly | `the dispatcher staffs a task that fills its owner exactly` | agency_rules_test.js:762 | `dispatchBacklog`, agency.js:2185 |
| owner is fully booked after the dispatch | `the owner is fully booked after the dispatch` | agency_rules_test.js:766 | `workload`, agency.js:1405 |
| a task with no capacity left waits for capacity | `a task with no capacity left waits for capacity` | agency_rules_test.js:771 | `dispatchBacklog`, agency.js:2185 |
| lead time has samples | `lead time has samples` | agency_rules_test.js:778 | `metrics`, agency.js:2982 |
| utilization is a fraction | `utilization is a fraction` | agency_rules_test.js:779 | `metrics`, agency.js:2982 |
| sla compliance is a fraction | `sla compliance is a fraction` | agency_rules_test.js:780 | `metrics`, agency.js:2982 |
| velocity tracks committed vs completed | `velocity tracks committed vs completed` | agency_rules_test.js:781 | `metrics`, agency.js:2982 |
| last phase closes the task through the walk | `the last phase closes the task through the walk` | agency_transition_test.js:839 | `advanceTask`, agency.js:2225 |
| work that has not started is cancelled | `work that has not started is cancelled` | agency_transition_test.js:855 | `cancelTask`, agency.js:3421 |
| a cancelled task leaves the board | `a cancelled task leaves the board` | agency_transition_test.js:856 | `cancelTask`, agency.js:3421 |
| work in progress may not be cancelled | `work in progress may not be cancelled` | agency_transition_test.js:866 | `cancelTask`, agency.js:3421 |
| work in review may not be cancelled | `work in review may not be cancelled` | agency_transition_test.js:874 | `cancelTask`, agency.js:3421 |
| blocked work carries an escalation | `the blocked work carries an escalation` | agency_transition_test.js:882 | `setTaskStatus` / `recordEscalation`, agency.js:2658 / 2854 |
| cancelling blocked work takes its escalation with it | `cancelling the blocked work takes its escalation with it` | agency_transition_test.js:886 | `cancelTask`, agency.js:3421 |

## Gaps

None found for the 14 named rules: each maps to a named case at the cited line and to the implementing function. The suites also cover additional rules not listed in the earlier report (approval/deployment gates, escalation ladder, token budgets, decisions, retrospective learning, defect-at-review, capacity refusal and estimate bounds, phase walk, P1–P9 project invariants, cancellation); those are out of scope for this verification.

## Verdict

The earlier report's coverage claim holds against the current tree: all 14 named rules are asserted by named test cases at the lines above, and each exercises the identified implementation function. Case names in the report match the source strings exactly; suite execution results are not re-verified here.

## Test evidence (run by the Orchestrator)

```
$ node tools/agency_rules_test.js
...
146 passed, 0 failed

$ node tools/agency_transition_test.js
...
100 passed, 0 failed
```

Both suites passed on 2026-12-12 (Node v20.18.0, working tree at commit `2050b0c`).