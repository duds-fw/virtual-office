# Autonomy wiring verification — `task_qh9dch` (2026-12-12)
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** Wire autonomy to agency API (Development, ai_engineer).
**Purpose:** the board carried no deliverable for this task even though the
wiring is in the tree. This records that the wiring satisfies the task as it
stands today.

## What the wiring does, and where it lives

| Claim | Evidence |
| --- | --- |
| A tick is run through the office's own HTTP surface | `server.js:3615` `POST /api/autonomy/tick`, `server.js:1256` `runAutonomyTickInner` |
| The tick's board moves go through the agency API, not through the state file | `server.js:3899` `POST /api/agency/advance`; `agency.js:2225` `advanceTask`; the tick reads the board through the engine's `load()`/`tasksById`, it never writes `state/agency.json` itself |
| The tick sees the work it owns, the lane it must close and the gate each phase waits on | `server.js:649` `tickBoardView`, `:614` `gateView` (gate id, status, and the roles that may sign it) |
| The tick sees why a delivery came back | `server.js:634` `changeRequestView`, `agency.js:2621-2649` `applyStatusTransition` recording `acceptanceFeedback = { reason, at, by }` |
| Every board call is authenticated and scoped | the role's scopes come from the roster (`server.js:279`), and a caller without the scope is refused (`server.js:352`) |
| Only a gate's own role may sign it | `server.js:3915-3938` `POST /api/agency/approve` refuses `role_not_approver` and `role_mismatch` |
| The tick cannot accept its own delivery | `agency.js:2517` `isExecutor` refusal inside `checkStatusTransition` |
| The tick cannot close a task whose phase gate is unsigned | `agency.js:2524-2533` (`gate_pending`) |
| A tick no provider can serve is parked as owed work, and a served tick pays the debt | `tools/queue_check.js` (10 passed, 0 failed) and `tools/autonomy_budget_test.js` (67 passed, 0 failed) |

## Test evidence (run by the Orchestrator, 2026-12-12)

```
node tools/autonomy_api_test.js     -> 26 passed, 0 failed
node tools/autonomy_budget_test.js  -> 67 passed, 0 failed
node tools/project_pipeline_test.js -> 119 passed, 0 failed
node tools/queue_check.js           -> 10 passed, 0 failed
```

## Verdict

The wiring satisfies the task: a tick drives the board through the office's
own API, sees the gate and the change-request reason it needs to act, and
cannot close work it has not had accepted. No defect was found.

Earlier verification of the same work: `docs/autonomy-api-wiring-verification.md`.
