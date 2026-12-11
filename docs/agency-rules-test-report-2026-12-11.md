# Agency lifecycle & resource rules — test report (2026-12-11)

<!-- office:board-history-record -->

Task: `task_l3e55b` "Test task lifecycle & resource rules" (Review / QA)

## Scope
Verified the task lifecycle and resource/capacity rules against the office's own test suites on HEAD `3e23453`.

## Commands run
- `node tools/agency_rules_test.js`
- `node tools/agency_transition_test.js`

## Results (real output, tail)
### agency_rules_test.js
- PASS the dispatcher staffs a task that fills its owner exactly
- PASS the owner is fully booked after the dispatch
- PASS a task with no capacity left waits for capacity
- PASS lead time has samples
- PASS utilization is a fraction
- PASS sla compliance is a fraction
- PASS velocity tracks committed vs completed
- **146 passed, 0 failed**

### agency_transition_test.js
- PASS the last phase closes the task through the walk
- PASS work that has not started is cancelled
- PASS a cancelled task leaves the board
- PASS work in progress may not be cancelled
- PASS work in review may not be cancelled
- PASS the blocked work carries an escalation
- PASS cancelling the blocked work takes its escalation with it
- **99 passed, 0 failed**

## Verdict
Both suites green. No failures. Lifecycle transitions and resource/capacity rules behave as specified.
